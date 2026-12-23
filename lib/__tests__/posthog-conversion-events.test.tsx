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
    window.sessionStorage.clear();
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

  it("fires waitlist_submitted with zero PII and the remembered source placement", async () => {
    const stub = installPostHogStub();
    const { rememberWaitlistPlacement } = await import("@/lib/posthog");
    const { WaitlistSection } = await import("@/components/WaitlistSection");
    const user = userEvent.setup();

    rememberWaitlistPlacement("hero");
    render(<WaitlistSection />);
    await user.type(screen.getByLabelText(/^name/i), "Taylor Parent");
    await user.type(screen.getByLabelText(/^email/i), "taylor@example.com");
    await user.type(screen.getByLabelText(/^phone/i), "3345550100");
    await user.click(screen.getByRole("button", { name: /notify me/i }));

    await waitFor(() => {
      expect(stub.captures).toEqual([
        [
          "waitlist_submitted",
          { source_placement: "hero", app: "storysummit" },
        ],
      ]);
    });
    assertZeroPii(stub.captures);
  });

  it("does not fire consultation_started on mount, then fires it on first interaction", async () => {
    const stub = installPostHogStub();
    const { BookConsultationForm } = await import(
      "@/components/BookConsultationForm"
    );
    const user = userEvent.setup();

    render(<BookConsultationForm />);
    expect(stub.captures).toEqual([]);

    await user.click(screen.getByLabelText(/athlete or parent name/i));
    expect(stub.captures).toEqual([
      ["consultation_started", { app: "storysummit" }],
    ]);

    await user.type(screen.getByLabelText(/athlete or parent name/i), "Pat");
    expect(
      stub.captures.filter(([name]) => name === "consultation_started")
    ).toHaveLength(1);
  });

  it("fires consultation_booked with role, focus, and format only", async () => {
    const stub = installPostHogStub();
    const { BookConsultationForm } = await import(
      "@/components/BookConsultationForm"
    );
    const user = userEvent.setup();

    render(<BookConsultationForm />);
    await user.type(screen.getByLabelText(/athlete or parent name/i), "Pat");
    await user.type(screen.getByLabelText(/^email/i), "pat@example.com");
    await user.click(screen.getByRole("radio", { name: /^athlete$/i }));
    await user.click(screen.getByRole("radio", { name: /wr training/i }));
    await user.click(screen.getByRole("radio", { name: /virtual/i }));
    await user.click(screen.getByTestId("submit-book"));

    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "consultation_booked",
        {
          role: "athlete",
          focus: "wr",
          format: "virtual",
          app: "storysummit",
        },
      ]);
    });

    const booked = stub.captures.filter(([name]) =>
      name.startsWith("consultation_")
    );
    assertZeroPii(booked);
    expect(JSON.stringify(booked)).not.toContain("Pat");
    expect(JSON.stringify(booked)).not.toContain("pat@example.com");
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

  it("fires waitlist_cta_clicked with approved placements only", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const { HeroSection } = await import("@/components/HeroSection");
    const { Navbar } = await import("@/components/Navbar");
    const { Footer } = await import("@/components/Footer");
    const { MobileCta } = await import("@/components/MobileCta");
    const GalleryPage = (await import("@/app/gallery/page")).default;

    const hero = render(<HeroSection />);
    await user.click(
      screen.getByRole("link", { name: /join next summit waitlist/i })
    );
    hero.unmount();

    const nav = render(<Navbar />);
    await user.click(screen.getAllByRole("link", { name: /join waitlist/i })[0]);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getAllByRole("link", { name: /join waitlist/i })[1]);
    nav.unmount();

    const footer = render(<Footer />);
    await user.click(screen.getByRole("link", { name: /join waitlist/i }));
    footer.unmount();

    const mobile = render(<MobileCta />);
    await user.click(screen.getByRole("link", { name: /join the waitlist/i }));
    mobile.unmount();

    render(<GalleryPage />);
    await user.click(screen.getByTestId("gallery-waitlist-cta"));

    expect(stub.captures).toEqual([
      ["waitlist_cta_clicked", { placement: "hero", app: "storysummit" }],
      ["waitlist_cta_clicked", { placement: "nav", app: "storysummit" }],
      [
        "waitlist_cta_clicked",
        { placement: "mobile_menu", app: "storysummit" },
      ],
      ["waitlist_cta_clicked", { placement: "footer", app: "storysummit" }],
      [
        "waitlist_cta_clicked",
        { placement: "mobile_cta", app: "storysummit" },
      ],
      ["waitlist_cta_clicked", { placement: "gallery", app: "storysummit" }],
    ]);
    assertZeroPii(stub.captures);
  });

  it("fires book_cta_clicked with placement from consultation buttons", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const { Navbar } = await import("@/components/Navbar");
    const { Footer } = await import("@/components/Footer");
    const { ConsultBand } = await import("@/components/ConsultBand");

    const nav = render(<Navbar />);
    await user.click(screen.getByRole("link", { name: /^book$/i }));
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getByTestId("mobile-book"));
    nav.unmount();

    const footer = render(<Footer />);
    await user.click(screen.getByRole("link", { name: /^book$/i }));
    await user.click(screen.getByRole("link", { name: /book a consultation/i }));
    footer.unmount();

    render(<ConsultBand />);
    await user.click(screen.getByRole("link", { name: /book a 1-on-1/i }));

    expect(stub.captures).toEqual([
      ["book_cta_clicked", { placement: "nav", app: "storysummit" }],
      ["book_cta_clicked", { placement: "mobile_menu", app: "storysummit" }],
      ["book_cta_clicked", { placement: "footer", app: "storysummit" }],
      ["book_cta_clicked", { placement: "footer", app: "storysummit" }],
      ["book_cta_clicked", { placement: "consult", app: "storysummit" }],
    ]);
    assertZeroPii(stub.captures);
  });

  it("fires timing_drill_started once and keeps timing_drill_completed", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const { TimingDrill } = await import("@/components/TimingDrill");

    render(<TimingDrill />);
    await user.click(screen.getByRole("button", { name: /snap it/i }));
    expect(stub.captures).toEqual([
      ["timing_drill_started", { app: "storysummit" }],
    ]);

    await user.click(screen.getByRole("button", { name: /snap it|throw/i }));
    expect(
      stub.captures.filter(([name]) => name === "timing_drill_started")
    ).toHaveLength(1);
    expect(JSON.stringify(stub.captures)).not.toMatch(/completions/);
  });

  it("fires camp_card_started once on first edit and keeps camp_card_saved", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const { CampCard } = await import("@/components/CampCard");

    render(<CampCard />);
    expect(stub.captures).toEqual([]);
    await user.type(screen.getByLabelText("Last name"), "Rivers");
    await user.type(screen.getByLabelText("Number"), "12");
    await user.click(screen.getByRole("radio", { name: "Receiver" }));

    expect(stub.captures).toEqual([
      ["camp_card_started", { app: "storysummit" }],
    ]);
    expect(JSON.stringify(stub.captures)).not.toContain("Rivers");
    expect(JSON.stringify(stub.captures)).not.toContain("12");
  });

  it("fires sponsor_mockup_used once and sponsor_tier_clicked from mockup and tiers", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const SponsorsPage = (await import("@/app/sponsors/page")).default;

    render(<SponsorsPage />);
    expect(stub.captures).toEqual([]);

    await user.click(screen.getByRole("radio", { name: "Gold" }));
    await user.type(screen.getByLabelText(/your business on the/i), "Lee Tire");
    expect(stub.captures).toEqual([
      ["sponsor_mockup_used", { app: "storysummit" }],
    ]);

    await user.click(screen.getByRole("link", { name: "Sponsor for $150" }));
    await user.click(screen.getByTestId("cta-platinum"));
    await user.click(screen.getByTestId("cta-gold"));

    expect(stub.captures).toEqual([
      ["sponsor_mockup_used", { app: "storysummit" }],
      [
        "sponsor_tier_clicked",
        { tier: "gold", source: "mockup", app: "storysummit" },
      ],
      [
        "sponsor_tier_clicked",
        { tier: "platinum", source: "tiers", app: "storysummit" },
      ],
      [
        "sponsor_tier_clicked",
        { tier: "gold", source: "tiers", app: "storysummit" },
      ],
    ]);
    expect(JSON.stringify(stub.captures)).not.toContain("Lee Tire");
    assertZeroPii(stub.captures);
  });

  it("fires gallery_album_clicked and gallery_photo_opened without photo metadata", async () => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const GalleryPage = (await import("@/app/gallery/page")).default;

    render(<GalleryPage />);
    await user.click(screen.getByTestId("album-01"));
    await user.click(screen.getByTestId("album-02"));
    await user.click(screen.getByTestId("album-03"));
    await user.click(screen.getAllByTestId("gallery-photo")[0]);

    expect(stub.captures).toEqual([
      [
        "gallery_album_clicked",
        { album: "google_drive", app: "storysummit" },
      ],
      [
        "gallery_album_clicked",
        { album: "captured_by_cecii", app: "storysummit" },
      ],
      [
        "gallery_album_clicked",
        { album: "visions_by_swint", app: "storysummit" },
      ],
      ["gallery_photo_opened", { app: "storysummit" }],
    ]);
    assertZeroPii(stub.captures);
  });

  it("fires sponsor_payment_method_selected with card or in_person", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const CheckoutPage = (await import("@/app/sponsors/checkout/page")).default;

    render(<CheckoutPage />);
    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "sponsor_checkout_started",
        { tier: "platinum", app: "storysummit" },
      ]);
    });

    await user.click(screen.getByRole("button", { name: /pay with card/i }));
    await user.click(screen.getByRole("button", { name: /pay in person/i }));

    expect(stub.captures).toContainEqual([
      "sponsor_payment_method_selected",
      { method: "card", app: "storysummit" },
    ]);
    expect(stub.captures).toContainEqual([
      "sponsor_payment_method_selected",
      { method: "in_person", app: "storysummit" },
    ]);
    assertZeroPii(stub.captures);
  });

  it("fires sponsor_checkout_completed only after in-person notification succeeds", async () => {
    const stub = installPostHogStub();
    const user = userEvent.setup();
    const CheckoutPage = (await import("@/app/sponsors/checkout/page")).default;

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    render(<CheckoutPage />);
    await user.click(screen.getByRole("button", { name: /pay in person/i }));
    await user.type(screen.getByPlaceholderText("Your Business Name"), "Lee Tire");
    await user.type(screen.getByPlaceholderText("Your Full Name"), "Alex Sponsor");
    await user.type(screen.getByPlaceholderText("you@example.com"), "alex@example.com");
    await user.type(screen.getByPlaceholderText("(555) 555-5555"), "3345550100");
    await user.click(screen.getByRole("button", { name: /continue to payment/i }));

    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "sponsor_checkout_completed",
        { tier: "platinum", method: "in_person", app: "storysummit" },
      ]);
    });
    assertZeroPii(stub.captures);
    expect(JSON.stringify(stub.captures)).not.toContain("Lee Tire");
    expect(JSON.stringify(stub.captures)).not.toContain("Alex Sponsor");
  });
});
