import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";

vi.mock("canvas-confetti", () => ({
  default: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () =>
    new URLSearchParams(
      "tier=gold&payment_intent=pi_test&redirect_status=succeeded"
    ),
}));

const TEST_KEY = "phc_test_checkout_completed_key";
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
  return { captures };
}

describe("sponsor_checkout_completed after card verification", () => {
  const originalEnv = { ...process.env };

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    window.history.replaceState({}, "", "/sponsors/success");
    Reflect.deleteProperty(window, "posthog");
    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests(PROD_HOST);
  });

  afterEach(async () => {
    process.env = { ...originalEnv };
    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests(undefined);
    vi.restoreAllMocks();
  });

  it("fires only after card payment is verified, with tier and method", async () => {
    const stub = installPostHogStub();
    const SuccessPage = (await import("@/app/sponsors/success/page")).default;

    render(<SuccessPage />);

    await waitFor(() => {
      expect(stub.captures).toContainEqual([
        "sponsor_checkout_completed",
        { tier: "gold", method: "card", app: "storysummit" },
      ]);
    });

    const serialized = JSON.stringify(stub.captures);
    expect(serialized).not.toContain("pi_test");
    expect(serialized).not.toContain("payment_intent");
  });
});
