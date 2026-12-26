import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TEST_KEY = "phc_test_unit_key";
const PROD_HOST = "www.storyssummit.net";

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

  beforeEach(async () => {
    vi.resetModules();
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    window.history.replaceState({}, "", "/");
    Reflect.deleteProperty(window, "posthog");
    Reflect.deleteProperty(window, "__storysummitPostHogInitialized");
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
      capture_pageleave: true,
      autocapture: true,
      capture_heatmaps: true,
      capture_exceptions: true,
      session_recording: {
        maskAllText: false,
        maskAllInputs: false,
        maskTextSelector: null,
        maskInputOptions: {
          password: true,
        },
        captureCanvas: {
          recordCanvas: true,
        },
      },
    });
    expect(queuedInit[1].capture_pageleave).toBe(true);
    expect(queuedInit[1].capture_exceptions).toBe(true);
    expect(typeof queuedInit[1].before_send).toBe("function");
    expect(typeof queuedInit[1].loaded).toBe("function");
    const recording = queuedInit[1].session_recording as Record<string, unknown>;
    expect(recording.maskAllText).toBe(false);
    expect(recording.maskAllInputs).toBe(false);
    expect(recording.maskTextSelector).toBeNull();
    expect(recording.maskInputOptions).toEqual({ password: true });
    expect(recording).not.toHaveProperty("maskTextFn");
    expect(JSON.stringify(recording)).not.toContain("card-maker");
    expect(JSON.stringify(recording)).not.toContain(".mock");
    expect(recording.captureCanvas).toEqual({ recordCanvas: true });

    const registerCall = [...(window.posthog as unknown as unknown[])].find(
      (entry) =>
        Array.isArray(entry) &&
        entry[0] === "register" &&
        (entry[1] as { app?: string })?.app === "storysummit"
    );
    expect(registerCall).toBeTruthy();
  });

  it("skips init/capture/metrics-facing helpers on non-production hosts even with key set", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const {
      isPostHogCaptureHost,
      shouldCapturePostHog,
      initPostHog,
      capturePostHogEvent,
      handlePostHogPathChange,
    } = await import("@/lib/posthog");

    expect(isPostHogCaptureHost("localhost")).toBe(false);
    expect(isPostHogCaptureHost("127.0.0.1")).toBe(false);
    expect(isPostHogCaptureHost("tresite-git-main-team.vercel.app")).toBe(
      false
    );
    expect(isPostHogCaptureHost("storyssummit.net")).toBe(true);
    expect(isPostHogCaptureHost("www.storyssummit.net")).toBe(true);

    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests("localhost");
    expect(shouldCapturePostHog()).toBe(false);
    expect(initPostHog()).toBe(false);
    expect(window.posthog).toBeUndefined();
    expect(
      document.querySelectorAll("script[data-storysummit-posthog]")
    ).toHaveLength(0);

    const stub = installPostHogStub();
    capturePostHogEvent("waitlist_submitted");
    handlePostHogPathChange("/");
    expect(stub.captures).toHaveLength(0);

    __setPostHogHostnameOverrideForTests("preview-app.vercel.app");
    expect(shouldCapturePostHog()).toBe(false);
    expect(initPostHog()).toBe(false);

    __setPostHogHostnameOverrideForTests("storyssummit.net");
    expect(shouldCapturePostHog()).toBe(true);
    Reflect.deleteProperty(window, "__storysummitPostHogInitialized");
    expect(initPostHog()).toBe(true);
  });

  it("stamps app via register before first events and before_send fallback", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const stub = installPostHogStub();
    const {
      initPostHog,
      filterPostHogBeforeSend,
      ensurePostHogAppProperty,
      POSTHOG_APP_PROPERTY,
    } = await import("@/lib/posthog");

    initPostHog("/");
    expect(stub.posthog.register).toHaveBeenCalledWith({
      app: POSTHOG_APP_PROPERTY,
    });
    // loaded callback also registers before route policy / opt-in.
    expect(stub.registers[0]).toEqual({ app: "storysummit" });

    window.history.replaceState({}, "", "/");
    for (const eventName of ["$pageview", "$opt_in", "$pageleave", "$exception"]) {
      const cleaned = filterPostHogBeforeSend({
        event: eventName,
        properties: {
          token: TEST_KEY,
          $pathname: "/",
          $current_url: "https://www.storyssummit.net/",
        },
      });
      expect(cleaned?.properties?.app).toBe("storysummit");
    }

    // Events that somehow arrive without app still get stamped.
    const missingApp = filterPostHogBeforeSend({
      event: "$pageview",
      properties: { $pathname: "/gallery" },
    });
    expect(missingApp?.properties?.app).toBe("storysummit");
    expect(ensurePostHogAppProperty({ placement: "hero" })).toEqual({
      placement: "hero",
      app: "storysummit",
    });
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

  it("excludes /admin, /login, /owner, /deleted, /directory, /auth, /api (and subpaths)", async () => {
    const { isPostHogExcludedPath } = await import("@/lib/posthog");

    expect(isPostHogExcludedPath("/admin")).toBe(true);
    expect(isPostHogExcludedPath("/admin/")).toBe(true);
    expect(isPostHogExcludedPath("/admin/login")).toBe(true);
    expect(isPostHogExcludedPath("/admin/registrations")).toBe(true);
    expect(isPostHogExcludedPath("/login")).toBe(true);
    expect(isPostHogExcludedPath("/login/callback")).toBe(true);
    expect(isPostHogExcludedPath("/owner")).toBe(true);
    expect(isPostHogExcludedPath("/owner/settings")).toBe(true);
    expect(isPostHogExcludedPath("/deleted")).toBe(true);
    expect(isPostHogExcludedPath("/deleted/restore")).toBe(true);
    expect(isPostHogExcludedPath("/directory")).toBe(true);
    expect(isPostHogExcludedPath("/directory/athletes")).toBe(true);
    expect(isPostHogExcludedPath("/auth")).toBe(true);
    expect(isPostHogExcludedPath("/auth/callback")).toBe(true);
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
        $session_entry_url:
          "https://storyssummit.net/gallery?utm=1&payment_intent=pi_x",
        $session_entry_referrer:
          "https://storyssummit.net/book?phone=555-0199#form",
        $pathname: "/sponsors",
      },
    });

    expect(cleaned).toEqual({
      event: "form_submit",
      properties: {
        placement: "hero",
        app: "storysummit",
        $current_url: "https://storyssummit.net/sponsors/success",
        $referrer: "https://storyssummit.net/register",
        $session_entry_url: "https://storyssummit.net/gallery",
        $session_entry_referrer: "https://storyssummit.net/book",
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
      [
        "$pageview",
        { $pathname: "/", $current_url: `${origin}/`, app: "storysummit" },
      ],
      [
        "$pageview",
        {
          $pathname: "/gallery",
          $current_url: `${origin}/gallery`,
          app: "storysummit",
        },
      ],
      [
        "$pageview",
        {
          $pathname: "/privacy",
          $current_url: `${origin}/privacy`,
          app: "storysummit",
        },
      ],
      [
        "$pageview",
        {
          $pathname: "/sponsors",
          $current_url: `${origin}/sponsors`,
          app: "storysummit",
        },
      ],
    ]);
    expect(stub.calls.stopSessionRecording).toBeGreaterThanOrEqual(3);
    expect(stub.calls.opt_out_capturing).toBe(3);
    expect(stub.calls.opt_in_capturing).toBeGreaterThanOrEqual(1);
    expect(stub.calls.startSessionRecording).toBeGreaterThanOrEqual(1);
    expect(stub.posthog.register).toHaveBeenCalledWith({ app: "storysummit" });
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllText: false,
      maskAllInputs: false,
      maskTextSelector: null,
      maskInputOptions: {
        password: true,
      },
      captureCanvas: {
        recordCanvas: true,
      },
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
        {
          $pathname: "/register",
          $current_url: `${origin}/register`,
          app: "storysummit",
        },
      ],
      [
        "$pageview",
        {
          $pathname: "/book",
          $current_url: `${origin}/book`,
          app: "storysummit",
        },
      ],
      [
        "$pageview",
        {
          $pathname: "/sponsors/checkout",
          $current_url: `${origin}/sponsors/checkout`,
          app: "storysummit",
        },
      ],
      [
        "$pageview",
        {
          $pathname: "/sponsors/success",
          $current_url: `${origin}/sponsors/success`,
          app: "storysummit",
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
      ["cta_click", { placement: "hero", app: "storysummit" }],
    ]);
  });

  it("before_send drops $exception events on excluded and youth/payment routes", async () => {
    const {
      filterPostHogBeforeSend,
      isPostHogExceptionBlockedPath,
    } = await import("@/lib/posthog");

    const blocked = [
      "/admin",
      "/admin/login",
      "/login",
      "/login/callback",
      "/owner",
      "/deleted",
      "/directory",
      "/auth",
      "/api",
      "/api/checkout",
      "/register",
      "/register/confirm",
      "/book",
      "/sponsors/checkout",
      "/sponsors/success",
    ];

    for (const path of blocked) {
      expect(isPostHogExceptionBlockedPath(path)).toBe(true);
    }
    expect(isPostHogExceptionBlockedPath("/")).toBe(false);
    expect(isPostHogExceptionBlockedPath("/gallery")).toBe(false);
    expect(isPostHogExceptionBlockedPath("/sponsors")).toBe(false);

    window.history.replaceState({}, "", "/admin/dashboard");
    expect(
      filterPostHogBeforeSend({
        event: "$exception",
        properties: {
          token: TEST_KEY,
          $exception_message: "boom",
          $pathname: "/gallery",
        },
      })
    ).toBeNull();

    window.history.replaceState({}, "", "/gallery");
    expect(
      filterPostHogBeforeSend({
        event: "$exception",
        properties: {
          token: TEST_KEY,
          $pathname: "/auth/callback",
          $exception_message: "auth boom",
        },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$exception",
        properties: {
          token: TEST_KEY,
          $current_url: "https://storyssummit.net/register?waitlist=true",
          $exception_message: "youth form boom",
        },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$exception",
        properties: {
          token: TEST_KEY,
          $pathname: "/sponsors/checkout",
          $exception_message: "stripe boom",
        },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$exception",
        properties: {
          token: TEST_KEY,
          $current_url:
            "https://storyssummit.net/sponsors/success?payment_intent=pi_x",
          $exception_message: "success boom",
        },
      })
    ).toBeNull();
  });

  it("before_send keeps public-route $exception events, preserves token, and deep-scrubs PII/Stripe", async () => {
    const { filterPostHogBeforeSend } = await import("@/lib/posthog");

    window.history.replaceState({}, "", "/gallery");
    const dirtyFrameUrl =
      "https://storyssummit.net/_next/static/chunks/app.js?payment_intent=pi_abc&payment_intent_client_secret=pi_abc_secret#x";
    const cleaned = filterPostHogBeforeSend({
      event: "$exception",
      properties: {
        token: TEST_KEY,
        distinct_id: "anon-1",
        email: "guardian@example.com",
        phone: "555-0199",
        name: "Jordan Youth",
        dob: "2013-04-12",
        address: "1 Main St",
        message: "please call guardian",
        notes: "medical note",
        $current_url:
          "https://storyssummit.net/gallery?utm=1&payment_intent=pi_leak",
        $referrer: "https://storyssummit.net/?email=parent@example.com",
        $session_entry_url:
          "https://storyssummit.net/sponsors?payment_intent_client_secret=sec",
        $session_entry_referrer:
          "https://storyssummit.net/privacy?phone=555-0100#top",
        $pathname: "/gallery",
        $exception_message:
          "Failed fetch for parent@example.com phone 555-0199 at https://storyssummit.net/api/x?payment_intent=pi_msg",
        $exception_list: [
          {
            type: "TypeError",
            value:
              "Cannot read props of parent@example.com (555-0100) https://storyssummit.net/book?payment_intent=pi_val",
            stacktrace: {
              type: "raw",
              frames: [
                {
                  filename: dirtyFrameUrl,
                  abs_path:
                    "/_next/static/chunks/app.js?payment_intent=pi_frame#y",
                  url: "https://storyssummit.net/gallery?email=kid@example.com",
                  function: "renderGallery",
                  lineno: 42,
                  colno: 7,
                },
              ],
            },
          },
        ],
        $heatmap_data: {
          "https://storyssummit.net/gallery?utm=keep": [
            { x: 1, y: 2, type: "click" },
          ],
          "https://storyssummit.net/sponsors/success?payment_intent=pi_heat": [
            { x: 3, y: 4, type: "move" },
          ],
        },
      },
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned?.event).toBe("$exception");
    expect(cleaned?.properties?.token).toBe(TEST_KEY);
    expect(cleaned?.properties?.app).toBe("storysummit");
    expect(cleaned?.properties?.distinct_id).toBe("anon-1");
    expect(cleaned?.properties?.$pathname).toBe("/gallery");
    expect(cleaned?.properties?.$current_url).toBe(
      "https://storyssummit.net/gallery"
    );
    expect(cleaned?.properties?.$referrer).toBe("https://storyssummit.net/");
    expect(cleaned?.properties?.$session_entry_url).toBe(
      "https://storyssummit.net/sponsors"
    );
    expect(cleaned?.properties?.$session_entry_referrer).toBe(
      "https://storyssummit.net/privacy"
    );

    // Youth / guardian PII property keys must be gone.
    expect(cleaned?.properties).not.toHaveProperty("email");
    expect(cleaned?.properties).not.toHaveProperty("phone");
    expect(cleaned?.properties).not.toHaveProperty("name");
    expect(cleaned?.properties).not.toHaveProperty("dob");
    expect(cleaned?.properties).not.toHaveProperty("address");
    expect(cleaned?.properties).not.toHaveProperty("message");
    expect(cleaned?.properties).not.toHaveProperty("notes");

    expect(cleaned?.properties?.$heatmap_data).toEqual({
      "https://storyssummit.net/gallery": [{ x: 1, y: 2, type: "click" }],
    });

    const serialized = JSON.stringify(cleaned);
    expect(serialized).not.toContain("parent@example.com");
    expect(serialized).not.toContain("guardian@example.com");
    expect(serialized).not.toContain("kid@example.com");
    expect(serialized).not.toContain("555-0199");
    expect(serialized).not.toContain("555-0100");
    expect(serialized).not.toContain("payment_intent=pi_");
    expect(serialized).not.toContain("payment_intent_client_secret=");
    expect(serialized).not.toContain("pi_leak");
    expect(serialized).not.toContain("pi_abc_secret");
    expect(serialized).not.toContain("pi_msg");
    expect(serialized).not.toContain("pi_val");
    expect(serialized).not.toContain("pi_frame");
    expect(serialized).not.toContain("pi_heat");
    expect(serialized).not.toContain("Jordan Youth");
    expect(serialized).not.toContain("2013-04-12");
    expect(serialized).not.toContain("medical note");

    // Token must survive scrubbing for posthog-js ingest.
    expect(serialized).toContain(`"token":"${TEST_KEY}"`);

    const exceptionList = cleaned?.properties?.$exception_list as Array<{
      value: string;
      stacktrace: { frames: Array<Record<string, unknown>> };
    }>;
    expect(exceptionList[0].value).toContain("[REDACTED_EMAIL]");
    expect(exceptionList[0].value).toContain("[REDACTED_PHONE]");
    expect(exceptionList[0].stacktrace.frames[0].filename).toBe(
      "https://storyssummit.net/_next/static/chunks/app.js"
    );
    expect(exceptionList[0].stacktrace.frames[0].abs_path).toBe(
      "/_next/static/chunks/app.js"
    );
    expect(exceptionList[0].stacktrace.frames[0].url).toBe(
      "https://storyssummit.net/gallery"
    );
    expect(cleaned?.properties?.$exception_message).toContain(
      "[REDACTED_EMAIL]"
    );
    expect(cleaned?.properties?.$exception_message).toContain(
      "[REDACTED_PHONE]"
    );
  });

  it("remembers only approved waitlist placements for later signup source", async () => {
    const {
      rememberWaitlistPlacement,
      readWaitlistPlacement,
    } = await import("@/lib/posthog");

    expect(readWaitlistPlacement()).toBeNull();
    rememberWaitlistPlacement("hero");
    expect(readWaitlistPlacement()).toBe("hero");
    rememberWaitlistPlacement("mobile_cta");
    expect(readWaitlistPlacement()).toBe("mobile_cta");
    window.sessionStorage.setItem("storysummit_waitlist_placement", "nav_clicked");
    expect(readWaitlistPlacement()).toBeNull();
  });

  it("init still no-ops when NEXT_PUBLIC_POSTHOG_KEY is unset (capture_exceptions gated)", async () => {
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const { initPostHog } = await import("@/lib/posthog");
    expect(initPostHog("/gallery")).toBe(false);
    expect(window.posthog).toBeUndefined();
    expect(
      document.querySelectorAll("script[data-storysummit-posthog]")
    ).toHaveLength(0);
  });

  it("scrubSensitiveText strips query/hash from embedded relative URLs (encoded youth PII)", async () => {
    const { scrubSensitiveText, filterPostHogBeforeSend } = await import(
      "@/lib/posthog"
    );

    expect(
      scrubSensitiveText(
        "Failed to fetch /api/waitlist?email=child%40example.com&name=Jordan#form"
      )
    ).toBe("Failed to fetch /api/waitlist");

    expect(
      scrubSensitiveText(
        "retry GET /register?phone=555-0199&guardian=parent%40example.com"
      )
    ).toBe("retry GET /register");

    window.history.replaceState({}, "", "/gallery");
    const cleaned = filterPostHogBeforeSend({
      event: "$exception",
      properties: {
        token: TEST_KEY,
        $pathname: "/gallery",
        $exception_message:
          "Failed to fetch /api/waitlist?email=child%40example.com&name=Jordan#form",
        $exception_list: [
          {
            type: "Error",
            value:
              "NetworkError on /book?email=kid%40example.com&name=Alex#confirm",
            stacktrace: { type: "raw", frames: [] },
          },
        ],
      },
    });

    expect(cleaned?.properties?.$exception_message).toBe(
      "Failed to fetch /api/waitlist"
    );
    const list = cleaned?.properties?.$exception_list as Array<{
      value: string;
    }>;
    expect(list[0].value).toBe("NetworkError on /book");
    const serialized = JSON.stringify(cleaned);
    expect(serialized).not.toContain("child%40example.com");
    expect(serialized).not.toContain("kid%40example.com");
    expect(serialized).not.toContain("name=Jordan");
    expect(serialized).not.toContain("name=Alex");
    expect(serialized).not.toContain("email=");
  });

  it("scrubStackFramePath preserves numeric Next.js chunk hashes (no phone redaction)", async () => {
    const { scrubStackFramePath, filterPostHogBeforeSend } = await import(
      "@/lib/posthog"
    );

    const chunkPath = "/_next/static/chunks/12345678-abcd.js";
    const chunkUrl = `https://storyssummit.net${chunkPath}`;

    expect(scrubStackFramePath(chunkUrl)).toBe(chunkUrl);
    expect(scrubStackFramePath(chunkPath)).toBe(chunkPath);
    expect(
      scrubStackFramePath(
        `${chunkUrl}?payment_intent=pi_x&email=parent@example.com#y`
      )
    ).toBe(chunkUrl);
    expect(
      scrubStackFramePath(
        `${chunkPath}?payment_intent_client_secret=sec#frame`
      )
    ).toBe(chunkPath);

    // Free-text scrubber would still redact phone-like digit runs; frames must not.
    const { scrubSensitiveText } = await import("@/lib/posthog");
    expect(scrubSensitiveText(chunkPath)).toContain("[REDACTED_PHONE]");
    expect(scrubStackFramePath(chunkPath)).not.toContain("[REDACTED_PHONE]");
    expect(scrubStackFramePath(chunkPath)).toContain("12345678");

    window.history.replaceState({}, "", "/gallery");
    const cleaned = filterPostHogBeforeSend({
      event: "$exception",
      properties: {
        token: TEST_KEY,
        $pathname: "/gallery",
        $exception_message: "chunk load error",
        $exception_list: [
          {
            type: "ChunkLoadError",
            value: "Loading chunk 12345678 failed",
            stacktrace: {
              type: "raw",
              frames: [
                {
                  filename: `${chunkUrl}?payment_intent=pi_frame`,
                  abs_path: `${chunkPath}?x=1`,
                  url: `${chunkUrl}?email=parent@example.com`,
                  function: "loadChunk",
                  lineno: 1,
                  colno: 1,
                },
              ],
            },
          },
        ],
      },
    });

    const frames = (
      cleaned?.properties?.$exception_list as Array<{
        stacktrace: { frames: Array<Record<string, string>> };
      }>
    )[0].stacktrace.frames;
    expect(frames[0].filename).toBe(chunkUrl);
    expect(frames[0].abs_path).toBe(chunkPath);
    expect(frames[0].url).toBe(chunkUrl);
    expect(JSON.stringify(frames)).toContain("12345678");
    expect(JSON.stringify(frames)).not.toContain("[REDACTED_PHONE]");
    expect(JSON.stringify(frames)).not.toContain("payment_intent");
    expect(JSON.stringify(frames)).not.toContain("parent@example.com");
  });

  it("before_send drops $pageleave on excluded routes and scrubs URLs/PII on public routes", async () => {
    const { filterPostHogBeforeSend } = await import("@/lib/posthog");

    window.history.replaceState({}, "", "/admin/dashboard");
    expect(
      filterPostHogBeforeSend({
        event: "$pageleave",
        properties: {
          $pathname: "/gallery",
          $current_url: "https://storyssummit.net/gallery",
        },
      })
    ).toBeNull();

    window.history.replaceState({}, "", "/gallery");
    expect(
      filterPostHogBeforeSend({
        event: "$pageleave",
        properties: {
          $pathname: "/api/checkout",
          distinct_id: "x",
        },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$pageleave",
        properties: {
          $current_url: "https://storyssummit.net/owner/settings",
          distinct_id: "x",
        },
      })
    ).toBeNull();

    expect(
      filterPostHogBeforeSend({
        event: "$pageleave",
        properties: {
          $pathname: "/auth/callback",
          distinct_id: "x",
        },
      })
    ).toBeNull();

    const cleaned = filterPostHogBeforeSend({
      event: "$pageleave",
      properties: {
        email: "parent@example.com",
        phone: "555-0100",
        name: "Alex",
        dob: "2012-05-01",
        $current_url:
          "https://storyssummit.net/gallery?utm=1&payment_intent=pi_leave",
        $referrer: "https://storyssummit.net/register?waitlist=true#form",
        $session_entry_url:
          "https://storyssummit.net/?payment_intent_client_secret=sec",
        $session_entry_referrer:
          "https://storyssummit.net/sponsors?tier=gold#pay",
        $pathname: "/gallery",
        $heatmap_data: {
          "https://storyssummit.net/gallery?utm=leave": [
            { x: 1, y: 2, type: "click" },
          ],
          "https://storyssummit.net/sponsors/success?payment_intent=pi_heat": [
            { x: 3, y: 4, type: "move" },
          ],
        },
        distinct_id: "x",
      },
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned?.event).toBe("$pageleave");
    expect(cleaned?.properties).toEqual({
      app: "storysummit",
      $current_url: "https://storyssummit.net/gallery",
      $referrer: "https://storyssummit.net/register",
      $session_entry_url: "https://storyssummit.net/",
      $session_entry_referrer: "https://storyssummit.net/sponsors",
      $pathname: "/gallery",
      $heatmap_data: {
        "https://storyssummit.net/gallery": [{ x: 1, y: 2, type: "click" }],
      },
      distinct_id: "x",
    });

    const serialized = JSON.stringify(cleaned);
    expect(serialized).not.toContain("parent@example.com");
    expect(serialized).not.toContain("555-0100");
    expect(serialized).not.toContain("payment_intent");
    expect(serialized).not.toContain("pi_leave");
    expect(serialized).not.toContain("pi_heat");
    expect(serialized).not.toContain("waitlist");
  });
});
