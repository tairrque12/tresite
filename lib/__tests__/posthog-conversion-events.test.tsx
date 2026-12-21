import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/image", () => ({
  default: ({
    alt,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => {
    const { priority, ...rest } = props;
    void priority;
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img alt={alt} {...rest} />;
  },
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("tier=platinum"),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/sponsors/checkout",
}));

vi.mock("@stripe/stripe-js", () => ({
  loadStripe: vi.fn(() => Promise.resolve(null)),
}));

vi.mock("@stripe/react-stripe-js", () => ({
  Elements: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  PaymentElement: () => null,
  useStripe: () => null,
  useElements: () => null,
}));

const TEST_KEY = "phc_test_conversion_key";
const PROD_HOST = "www.storyssummit.net";

type CaptureCall = [string, Record<string, unknown>?];

function installPostHogStub() {
  const captures: CaptureCall[] = [];
  const posthog = {
    init: vi.fn(),
    capture: vi.fn((event: string, properties?: Record<string, unknown>) => {
      captures.push([event, properties]);
    }),
    register: vi.fn(),
    stopSessionRecording: vi.fn(),
    startSessionRecording: vi.fn(),
    opt_out_capturing: vi.fn(),
    opt_in_capturing: vi.fn(),
    has_opted_out_capturing: vi.fn(() => false),
  };
  Object.defineProperty(window, "posthog", {
    configurable: true,
    writable: true,
    value: posthog,
  });
  return { posthog, captures };
}

function assertZeroPii(payload: unknown) {
  const serialized = JSON.stringify(payload);
  expect(serialized).not.toMatch(/@example\.com/i);
  expect(serialized).not.toMatch(/"email"/i);
  expect(serialized).not.toMatch(/"phone"/i);
  expect(serialized).not.toMatch(/3345550100/);
  expect(serialized).not.toMatch(/\?/);
  expect(serialized).not.toMatch(/payment_intent/i);
  expect(serialized).not.toContain("Taylor Parent");
  expect(serialized).not.toContain("Alex Sponsor");
  expect(serialized).not.toContain("We want to sponsor");
}

describe("PostHog conversion events (zero PII)", () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    window.history.replaceState({}, "", "/");
    Reflect.deleteProperty(window, "posthog");
    Reflect.deleteProperty(window, "__storysummitPostHogInitialized");
    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests(PROD_HOST);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );
  });

  afterEach(async () => {
    process.env = { ...originalEnv };
    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests(undefined);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("fires waitlist_submitted with zero PII on successful waitlist submit", async () => {
    const stub = installPostHogStub();
    const { WaitlistSection } = await import("@/components/WaitlistSection");
    const user = userEvent.setup();

    render(<WaitlistSection />);
    await user.type(screen.getByLabelText(/^name/i), "Taylor Parent");
    await user.type(screen.getByLabelText(/^email/i), "taylor@example.com");
    await user.type(screen.getByLabelText(/^phone/i), "3345550100");
    await user.click(screen.getByRole("button", { name: /notify me/i }));

    await waitFor(() => {
      expect(stub.captures).toEqual([
        ["waitlist_submitted", { app: "storysummit" }],
      ]);
    });
    assertZeroPii(stub.captures);
  });

  it("fires consultation_started on mount and consultation_booked on success", async () => {
    const stub = installPostHogStub();
    const { BookConsultationForm } = await import(
      "@/components/BookConsultationForm"
    );
    const user = userEvent.setup();

    render(<BookConsultationForm />);
    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "consultation_started",
        { app: "storysummit" },
      ]);
    });

    await user.type(screen.getByLabelText(/athlete or parent name/i), "Pat");
    await user.type(screen.getByLabelText(/^email/i), "pat@example.com");
    await user.click(screen.getByTestId("submit-book"));

    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "consultation_booked",
        { app: "storysummit" },
      ]);
    });

    const booked = stub.captures.filter(([name]) =>
      name.startsWith("consultation_")
    );
    assertZeroPii(booked);
  });

  it("fires sponsor_inquiry_submitted with non-PII tier only", async () => {
    const stub = installPostHogStub();
    const { SponsorInquiryForm } = await import(
      "@/components/SponsorInquiryForm"
    );
    const user = userEvent.setup();

    render(<SponsorInquiryForm />);
    await user.type(screen.getByLabelText(/^name$/i), "Alex Sponsor");
    await user.type(screen.getByLabelText(/^email$/i), "alex@example.com");
    await user.click(screen.getByRole("radio", { name: /gold/i }));
    await user.type(
      screen.getByLabelText(/^message$/i),
      "We want to sponsor the next summit"
    );
    await user.click(screen.getByTestId("sponsor-inquiry-submit"));

    await waitFor(() => {
      expect(stub.captures).toEqual([
        ["sponsor_inquiry_submitted", { tier: "gold", app: "storysummit" }],
      ]);
    });
    assertZeroPii(stub.captures);
  });

  it("fires audience_tab_selected with parent|athlete|sponsor only", async () => {
    const stub = installPostHogStub();
    const { HeroSection } = await import("@/components/HeroSection");
    const user = userEvent.setup();

    render(<HeroSection />);
    await user.click(screen.getByRole("tab", { name: /athlete/i }));
    await user.click(screen.getByRole("tab", { name: /sponsor/i }));
    await user.click(screen.getByRole("tab", { name: /parent/i }));

    expect(stub.captures).toEqual([
      [
        "audience_tab_selected",
        { audience: "athlete", app: "storysummit" },
      ],
      [
        "audience_tab_selected",
        { audience: "sponsor", app: "storysummit" },
      ],
      [
        "audience_tab_selected",
        { audience: "parent", app: "storysummit" },
      ],
    ]);
    assertZeroPii(stub.captures);
  });

  it("fires sponsor_checkout_started with non-PII tier on checkout mount", async () => {
    const stub = installPostHogStub();
    const CheckoutPage = (await import("@/app/sponsors/checkout/page")).default;
    render(<CheckoutPage />);

    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "sponsor_checkout_started",
        { tier: "platinum", app: "storysummit" },
      ]);
    });
    assertZeroPii(stub.captures);
  });
});
