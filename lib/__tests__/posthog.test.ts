import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TEST_KEY = "phc_test_unit_key";

type CaptureCall = [string, Record<string, unknown>?];

function installPostHogStub() {
  const captures: CaptureCall[] = [];
  const registers: Record<string, unknown>[] = [];
  const calls = {
    stopSessionRecording: 0,
    opt_out_capturing: 0,
    opt_in_capturing: 0,
    startSessionRecording: 0,
  };
  let optedOut = false;

  const posthog = {
    __loaded: true,
    init: vi.fn((key: string, config: Record<string, unknown>) => {
      posthog.__initKey = key;
      posthog.__initConfig = config;
      const loaded = config.loaded as
        | ((client: typeof posthog) => void)
        | undefined;
      if (typeof loaded === "function") {
        loaded(posthog);
      }
    }),
    capture: vi.fn((event: string, properties?: Record<string, unknown>) => {
      captures.push([event, properties]);
    }),
    register: vi.fn((props: Record<string, unknown>) => {
      registers.push(props);
    }),
    stopSessionRecording: vi.fn(() => {
      calls.stopSessionRecording += 1;
    }),
    opt_out_capturing: vi.fn(() => {
      calls.opt_out_capturing += 1;
      optedOut = true;
    }),
    opt_in_capturing: vi.fn(() => {
      calls.opt_in_capturing += 1;
      optedOut = false;
    }),
    has_opted_out_capturing: vi.fn(() => optedOut),
    startSessionRecording: vi.fn(() => {
      calls.startSessionRecording += 1;
    }),
    __initKey: undefined as string | undefined,
    __initConfig: undefined as Record<string, unknown> | undefined,
  };

  Object.defineProperty(window, "posthog", {
    configurable: true,
    writable: true,
    value: posthog,
  });

  return { posthog, captures, registers, calls };
}

describe("posthog helpers", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    window.history.replaceState({}, "", "/");
    Reflect.deleteProperty(window, "posthog");
    Reflect.deleteProperty(window, "__storysummitPostHogInitialized");
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("reads NEXT_PUBLIC_POSTHOG_KEY and HOST via direct process.env access (no env alias)", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const source = fs.readFileSync(
      path.join(process.cwd(), "lib/posthog.ts"),
      "utf8"
    );

    expect(source).toMatch(/process\.env\.NEXT_PUBLIC_POSTHOG_KEY/);
    expect(source).toMatch(/process\.env\.NEXT_PUBLIC_POSTHOG_HOST/);
    expect(source).not.toMatch(
      /(?:const|let|var)\s+env\s*=\s*process\.env\b/
    );
  });

  it("no-ops cleanly when NEXT_PUBLIC_POSTHOG_KEY is unset", async () => {
    const { initPostHog, capturePostHogEvent, handlePostHogPathChange } =
      await import("@/lib/posthog");

    expect(initPostHog()).toBe(false);
    expect(
      document.querySelectorAll("script[data-storysummit-posthog]")
    ).toHaveLength(0);
    expect(window.posthog).toBeUndefined();

    expect(() => {
      capturePostHogEvent("cta_click", { placement: "hero" });
      handlePostHogPathChange("/");
    }).not.toThrow();
  });

  it("no-ops when the key is only whitespace", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = "   ";
    const { initPostHog, getPostHogKey } = await import("@/lib/posthog");
    expect(getPostHogKey()).toBeNull();
    expect(initPostHog()).toBe(false);
    expect(
      document.querySelectorAll("script[data-storysummit-posthog]")
    ).toHaveLength(0);
  });

  it("initializes with portfolio defaults when the key is set", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = `  ${TEST_KEY}  `;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;

    const { initPostHog, getPostHogHost, getPostHogKey } =
      await import("@/lib/posthog");

    expect(getPostHogKey()).toBe(TEST_KEY);
    expect(getPostHogHost()).toBe("https://us.i.posthog.com");
    expect(initPostHog()).toBe(true);

    const script = document.querySelector("script[data-storysummit-posthog]");
    expect(script).toBeTruthy();
    expect(script?.getAttribute("src")).toContain("/static/array.js");
    expect(script?.getAttribute("src")).toContain("us-assets.i.posthog.com");

    const queuedInit = (
      window.posthog as unknown as { _i: [string, Record<string, unknown>][] }
    )._i[0];
    expect(queuedInit[0]).toBe(TEST_KEY);
    expect(queuedInit[1]).toMatchObject({
      api_host: "https://us.i.posthog.com",
      capture_pageview: false,
      autocapture: true,
      capture_heatmaps: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: "*",
      },
    });
    expect(typeof queuedInit[1].before_send).toBe("function");
    expect(typeof queuedInit[1].loaded).toBe("function");

    const registerCall = [...(window.posthog as unknown as unknown[])].find(
      (entry) =>
        Array.isArray(entry) &&
        entry[0] === "register" &&
        (entry[1] as { app?: string })?.app === "storysummit"
    );
    expect(registerCall).toBeTruthy();
  });

  it("uses NEXT_PUBLIC_POSTHOG_HOST when provided", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://eu.i.posthog.com";

    const { initPostHog, getPostHogHost } = await import("@/lib/posthog");
    expect(getPostHogHost()).toBe("https://eu.i.posthog.com");
    initPostHog();

    const queuedInit = (
      window.posthog as unknown as { _i: [string, Record<string, unknown>][] }
    )._i[0];
    expect(queuedInit[1].api_host).toBe("https://eu.i.posthog.com");
    const script = document.querySelector("script[data-storysummit-posthog]");
    expect(script?.getAttribute("src")).toContain("eu-assets.i.posthog.com");
  });

  it("sets disable_session_recording when initializing on a no-replay route", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    window.history.replaceState({}, "", "/register");

    const { initPostHog } = await import("@/lib/posthog");
    initPostHog();

    const queuedInit = (
      window.posthog as unknown as { _i: [string, Record<string, unknown>][] }
    )._i[0];
    expect(queuedInit[1].disable_session_recording).toBe(true);
  });

  it("excludes /admin, /admin/*, /api, and /api/* paths", async () => {
    const { isPostHogExcludedPath } = await import("@/lib/posthog");

    expect(isPostHogExcludedPath("/admin")).toBe(true);
    expect(isPostHogExcludedPath("/admin/")).toBe(true);
    expect(isPostHogExcludedPath("/admin/login")).toBe(true);
    expect(isPostHogExcludedPath("/admin/registrations")).toBe(true);
    expect(isPostHogExcludedPath("/api")).toBe(true);
    expect(isPostHogExcludedPath("/api/")).toBe(true);
    expect(isPostHogExcludedPath("/api/checkout")).toBe(true);
    expect(isPostHogExcludedPath("/")).toBe(false);
    expect(isPostHogExcludedPath("/gallery")).toBe(false);
    expect(isPostHogExcludedPath("/sponsors")).toBe(false);
    expect(isPostHogExcludedPath("/privacy")).toBe(false);
    expect(isPostHogExcludedPath("/register")).toBe(false);
    expect(isPostHogExcludedPath("/book")).toBe(false);
    expect(isPostHogExcludedPath("/administrator")).toBe(false);
    expect(isPostHogExcludedPath("/apiv2")).toBe(false);
    expect(isPostHogExcludedPath(undefined)).toBe(false);
    expect(isPostHogExcludedPath(null)).toBe(false);
  });

  it("marks youth/payment routes as no-replay", async () => {
    const {
      isPostHogNoReplayPath,
      isPostHogSessionRecordingAllowedPath,
    } = await import("@/lib/posthog");

    expect(isPostHogNoReplayPath("/register")).toBe(true);
    expect(isPostHogNoReplayPath("/register/confirm")).toBe(true);
    expect(isPostHogNoReplayPath("/book")).toBe(true);
    expect(isPostHogNoReplayPath("/book/confirm")).toBe(true);
    expect(isPostHogNoReplayPath("/sponsors/checkout")).toBe(true);
    expect(isPostHogNoReplayPath("/sponsors/checkout/pay")).toBe(true);
    expect(isPostHogNoReplayPath("/sponsors/success")).toBe(true);
    expect(isPostHogNoReplayPath("/sponsors/success/thanks")).toBe(true);
    expect(isPostHogNoReplayPath("/sponsors")).toBe(false);
    expect(isPostHogNoReplayPath("/")).toBe(false);

    expect(isPostHogSessionRecordingAllowedPath("/")).toBe(true);
    expect(isPostHogSessionRecordingAllowedPath("/gallery")).toBe(true);
    expect(isPostHogSessionRecordingAllowedPath("/sponsors")).toBe(true);
    expect(isPostHogSessionRecordingAllowedPath("/privacy")).toBe(true);
    expect(isPostHogSessionRecordingAllowedPath("/register")).toBe(false);
    expect(isPostHogSessionRecordingAllowedPath("/book")).toBe(false);
    expect(isPostHogSessionRecordingAllowedPath("/sponsors/checkout")).toBe(
      false
    );
    expect(isPostHogSessionRecordingAllowedPath("/sponsors/success")).toBe(
      false
    );
    expect(isPostHogSessionRecordingAllowedPath("/admin")).toBe(false);
  });

  it("sanitizeAnalyticsUrl strips query strings and hash fragments", async () => {
    const { sanitizeAnalyticsUrl } = await import("@/lib/posthog");

    expect(
      sanitizeAnalyticsUrl(
        "https://storyssummit.net/sponsors/success?payment_intent=pi_secret&tier=gold#receipt"
      )
    ).toBe("https://storyssummit.net/sponsors/success");

    expect(
      sanitizeAnalyticsUrl("https://storyssummit.net/register?waitlist=true")
    ).toBe("https://storyssummit.net/register");

    expect(sanitizeAnalyticsUrl("/sponsors?tier=gold#pay")).toBe("/sponsors");
  });

  it("before_send drops excluded paths from window, $pathname, and $current_url", async () => {
    const { filterPostHogBeforeSend } = await import("@/lib/posthog");

    window.history.replaceState({}, "", "/admin/dashboard");
    expect(
      filterPostHogBeforeSend({
        event: "$pageview",
        properties: { $pathname: "/gallery", distinct_id: "x" },
      })
    ).toBeNull();

    window.history.replaceState({}, "", "/gallery");
    expect(
      filterPostHogBeforeSend({
        event: "$pageview",
        properties: { $pathname: "/admin/users", distinct_id: "x" },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$pageview",
        properties: {
          $current_url: "https://storyssummit.net/api/checkout?x=1",
          distinct_id: "x",
        },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$pageview",
        properties: {
          $pathname: "/api/webhooks",
          distinct_id: "x",
        },
      })
    ).toBeNull();
  });

  it("before_send strips PII keys and sanitizes URL properties", async () => {
    const { filterPostHogBeforeSend } = await import("@/lib/posthog");

    window.history.replaceState({}, "", "/sponsors");
    const cleaned = filterPostHogBeforeSend({
      event: "form_submit",
      properties: {
        placement: "hero",
        email: "parent@example.com",
        phone: "555-0100",
        name: "Alex",
        dob: "2012-05-01",
        address: "123 Main St",
        message: "hello",
        notes: "private",
        $current_url:
          "https://storyssummit.net/sponsors/success?payment_intent=pi_secret",
        $referrer: "https://storyssummit.net/register?waitlist=true#form",
        $pathname: "/sponsors",
      },
    });

    expect(cleaned).toEqual({
      event: "form_submit",
      properties: {
        placement: "hero",
        $current_url: "https://storyssummit.net/sponsors/success",
        $referrer: "https://storyssummit.net/register",
        $pathname: "/sponsors",
      },
    });
  });

  it("before_send drops $heatmap_data keys for Stripe success URLs (payment_intent leak)", async () => {
    const { filterPostHogBeforeSend } = await import("@/lib/posthog");

    window.history.replaceState({}, "", "/");
    const dirtyKey =
      "https://www.storyssummit.net/sponsors/success?payment_intent=pi_123&payment_intent_client_secret=pi_123_secret_xyz";
    const cleaned = filterPostHogBeforeSend({
      event: "$$heatmap",
      properties: {
        $heatmap_data: {
          [dirtyKey]: [{ x: 10, y: 20, type: "click" }],
        },
        distinct_id: "x",
      },
    });

    expect(cleaned).toBeNull();

    const mixed = filterPostHogBeforeSend({
      event: "$autocapture",
      properties: {
        $heatmap_data: {
          [dirtyKey]: [{ x: 10, y: 20, type: "click" }],
          "https://www.storyssummit.net/gallery": [{ x: 1, y: 2, type: "move" }],
        },
        $current_url:
          "https://www.storyssummit.net/gallery?utm=1#section",
        distinct_id: "x",
      },
    });

    expect(mixed).not.toBeNull();
    const serialized = JSON.stringify(mixed);
    expect(serialized).not.toContain("payment_intent");
    expect(serialized).not.toContain("payment_intent_client_secret");
    expect(serialized).not.toContain("pi_123");
    expect(serialized).not.toContain("pi_123_secret_xyz");
    expect(mixed?.properties?.$heatmap_data).toEqual({
      "https://www.storyssummit.net/gallery": [
        { x: 1, y: 2, type: "move" },
      ],
    });
  });

  it("before_send sanitizes $heatmap_data URL keys (query/hash stripped)", async () => {
    const { filterPostHogBeforeSend, stripUrlQueryAndHash } = await import(
      "@/lib/posthog"
    );

    window.history.replaceState({}, "", "/");
    const dirtyKey = "https://www.storyssummit.net/?waitlist=true#hero";
    expect(stripUrlQueryAndHash(dirtyKey)).toBe(
      "https://www.storyssummit.net/"
    );

    const cleaned = filterPostHogBeforeSend({
      event: "$$heatmap",
      properties: {
        $heatmap_data: {
          [dirtyKey]: [{ x: 5, y: 8, type: "click" }],
          "https://www.storyssummit.net/?tier=gold": [
            { x: 9, y: 1, type: "move" },
          ],
        },
        distinct_id: "x",
      },
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned?.properties?.$heatmap_data).toEqual({
      "https://www.storyssummit.net/": [
        { x: 5, y: 8, type: "click" },
        { x: 9, y: 1, type: "move" },
      ],
    });
    const serialized = JSON.stringify(cleaned);
    expect(serialized).not.toContain("waitlist");
    expect(serialized).not.toContain("tier=gold");
    expect(serialized).not.toContain("#hero");
  });

  it("captures sanitized SPA $pageview on allowed routes and opts out on /admin and /api", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const stub = installPostHogStub();
    const { initPostHog, handlePostHogPathChange } = await import(
      "@/lib/posthog"
    );

    initPostHog();
    handlePostHogPathChange("/");
    handlePostHogPathChange("/gallery");
    handlePostHogPathChange("/privacy");
    handlePostHogPathChange("/admin");
    handlePostHogPathChange("/admin/settings");
    handlePostHogPathChange("/api/checkout");
    handlePostHogPathChange("/sponsors");

    const origin = window.location.origin;
    expect(stub.captures).toEqual([
      ["$pageview", { $pathname: "/", $current_url: `${origin}/` }],
      [
        "$pageview",
        { $pathname: "/gallery", $current_url: `${origin}/gallery` },
      ],
      [
        "$pageview",
        { $pathname: "/privacy", $current_url: `${origin}/privacy` },
      ],
      [
        "$pageview",
        { $pathname: "/sponsors", $current_url: `${origin}/sponsors` },
      ],
    ]);
    expect(stub.calls.stopSessionRecording).toBeGreaterThanOrEqual(3);
    expect(stub.calls.opt_out_capturing).toBe(3);
    expect(stub.calls.opt_in_capturing).toBeGreaterThanOrEqual(1);
    expect(stub.calls.startSessionRecording).toBeGreaterThanOrEqual(1);
    expect(stub.posthog.register).toHaveBeenCalledWith({ app: "storysummit" });
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllInputs: true,
      maskTextSelector: "*",
    });
  });

  it("stops session recording on youth registration, booking, and Stripe routes", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    window.history.replaceState({}, "", "/register");
    const stub = installPostHogStub();
    const { initPostHog, handlePostHogPathChange } = await import(
      "@/lib/posthog"
    );

    initPostHog("/register");
    expect(stub.posthog.__initConfig?.disable_session_recording).toBe(true);
    expect(stub.calls.startSessionRecording).toBe(0);

    const stopBefore = stub.calls.stopSessionRecording;
    const origin = window.location.origin;

    handlePostHogPathChange("/register");
    handlePostHogPathChange("/book");
    handlePostHogPathChange("/sponsors/checkout");
    handlePostHogPathChange("/sponsors/success");

    expect(stub.calls.stopSessionRecording - stopBefore).toBe(4);
    expect(stub.calls.startSessionRecording).toBe(0);
    expect(stub.calls.opt_out_capturing).toBe(0);
    expect(stub.captures).toEqual([
      [
        "$pageview",
        { $pathname: "/register", $current_url: `${origin}/register` },
      ],
      ["$pageview", { $pathname: "/book", $current_url: `${origin}/book` }],
      [
        "$pageview",
        {
          $pathname: "/sponsors/checkout",
          $current_url: `${origin}/sponsors/checkout`,
        },
      ],
      [
        "$pageview",
        {
          $pathname: "/sponsors/success",
          $current_url: `${origin}/sponsors/success`,
        },
      ],
    ]);
  });

  it("re-opts in via loaded callback when current path is allowed after visiting excluded", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    window.history.replaceState({}, "", "/admin");

    const stub = installPostHogStub();
    const { initPostHog, handlePostHogPathChange } = await import(
      "@/lib/posthog"
    );

    // Visit excluded first (queues opt-out before array.js "loads")
    handlePostHogPathChange("/admin");
    expect(stub.calls.opt_out_capturing).toBe(1);

    // Navigate to public route, then init — loaded should re-opt-in
    window.history.replaceState({}, "", "/");
    Reflect.deleteProperty(window, "__storysummitPostHogInitialized");
    stub.posthog.__loaded = false;
    stub.calls.opt_in_capturing = 0;

    initPostHog("/");
    expect(stub.calls.opt_in_capturing).toBeGreaterThanOrEqual(1);
    expect(stub.calls.startSessionRecording).toBeGreaterThanOrEqual(1);
  });

  it("forwards capture events only when initialized and not on excluded routes", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const stub = installPostHogStub();
    const { initPostHog, capturePostHogEvent } = await import("@/lib/posthog");

    initPostHog();
    window.history.replaceState({}, "", "/gallery");
    capturePostHogEvent("cta_click", { placement: "hero" });

    window.history.replaceState({}, "", "/admin");
    capturePostHogEvent("cta_click", { placement: "admin" });

    window.history.replaceState({}, "", "/api/checkout");
    capturePostHogEvent("cta_click", { placement: "api" });

    expect(stub.captures).toEqual([
      ["cta_click", { placement: "hero" }],
    ]);
  });
});
