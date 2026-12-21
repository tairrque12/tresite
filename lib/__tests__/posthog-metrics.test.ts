import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "fs";
import path from "path";

const TEST_KEY = "phc_test_metrics_key_storysummit";
const PROD_HOST = "www.storyssummit.net";

type FetchCall = {
  url: string;
  init?: RequestInit;
};

function parseBody(init?: RequestInit): Record<string, unknown> {
  if (!init?.body || typeof init.body !== "string") {
    throw new Error("Expected JSON body string");
  }
  return JSON.parse(init.body) as Record<string, unknown>;
}

function allMetricPayloads(calls: FetchCall[]): Array<Record<string, unknown>> {
  return calls.map((call) => parseBody(call.init));
}

function flattenMetricNames(payload: Record<string, unknown>): string[] {
  const resourceMetrics = payload.resourceMetrics as Array<{
    scopeMetrics: Array<{ metrics: Array<{ name: string }> }>;
  }>;
  return resourceMetrics.flatMap((rm) =>
    rm.scopeMetrics.flatMap((sm) => sm.metrics.map((m) => m.name))
  );
}

function flattenAttributes(
  payload: Record<string, unknown>
): Array<{ key: string; value: { stringValue?: string } }> {
  const resourceMetrics = payload.resourceMetrics as Array<{
    scopeMetrics: Array<{
      metrics: Array<{
        sum?: {
          dataPoints: Array<{
            attributes: Array<{ key: string; value: { stringValue?: string } }>;
          }>;
        };
        histogram?: {
          dataPoints: Array<{
            attributes: Array<{ key: string; value: { stringValue?: string } }>;
          }>;
        };
      }>;
    }>;
  }>;

  const attrs: Array<{ key: string; value: { stringValue?: string } }> = [];
  for (const rm of resourceMetrics) {
    for (const sm of rm.scopeMetrics) {
      for (const metric of sm.metrics) {
        for (const dp of metric.sum?.dataPoints ?? []) {
          attrs.push(...dp.attributes);
        }
        for (const dp of metric.histogram?.dataPoints ?? []) {
          attrs.push(...dp.attributes);
        }
      }
    }
  }
  return attrs;
}

describe("posthog metrics (OTLP/JSON)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let fetchCalls: FetchCall[];

  beforeEach(async () => {
    vi.resetModules();
    vi.useRealTimers();
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    fetchCalls = [];
    fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      fetchCalls.push({
        url: String(input),
        init,
      });
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests(PROD_HOST);
  });

  afterEach(async () => {
    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests(undefined);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("reads NEXT_PUBLIC_POSTHOG_KEY/HOST via direct process.env access (no env alias)", async () => {
    const source = fs.readFileSync(
      path.join(process.cwd(), "lib/posthog-metrics.ts"),
      "utf8"
    );
    // Metrics module reuses getPostHogKey/Host which already do direct reads.
    // Ensure this file never introduces a dynamic env alias.
    expect(source).not.toMatch(/const\s+env\s*=\s*process\.env/);
    expect(source).not.toMatch(/process\.env\[/);

    const posthogSource = fs.readFileSync(
      path.join(process.cwd(), "lib/posthog.ts"),
      "utf8"
    );
    expect(posthogSource).toMatch(/process\.env\.NEXT_PUBLIC_POSTHOG_KEY/);
    expect(posthogSource).toMatch(/process\.env\.NEXT_PUBLIC_POSTHOG_HOST/);
  });

  it("cleanly no-ops when NEXT_PUBLIC_POSTHOG_KEY is unset (zero fetch calls)", async () => {
    const {
      exportPostHogMetrics,
      recordApiMetrics,
      captureWebPageLoadMetric,
      withApiMetrics,
      buildCounterMetric,
    } = await import("@/lib/posthog-metrics");

    await exportPostHogMetrics([
      buildCounterMetric("app.api.requests", 1, []),
    ]);
    await recordApiMetrics({
      route: "/api/waitlist",
      status: 200,
      durationMs: 12,
    });

    const cleanup = captureWebPageLoadMetric("/");
    cleanup();

    const handler = withApiMetrics("/api/waitlist", async () => {
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });
    const response = await handler(new Request("https://storyssummit.net/api/waitlist"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(fetchCalls).toHaveLength(0);
  });

  it("no-ops when NEXT_PUBLIC_POSTHOG_KEY is whitespace-only", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = "   ";
    const { recordApiMetrics } = await import("@/lib/posthog-metrics");
    await recordApiMetrics({
      route: "/api/waitlist",
      status: 200,
      durationMs: 5,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("emits OTLP/JSON to /i/v1/metrics with Bearer auth for api + page-load metrics", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;

    const { recordApiMetrics, exportPostHogMetrics, buildHistogramMetric, METRIC_WEB_PAGE_LOAD_MS, METRIC_APP } =
      await import("@/lib/posthog-metrics");

    await recordApiMetrics({
      route: "/api/waitlist",
      status: 201,
      durationMs: 42.5,
      hostname: PROD_HOST,
    });

    await exportPostHogMetrics(
      [
        buildHistogramMetric(METRIC_WEB_PAGE_LOAD_MS, 320, [
          { key: "app", value: { stringValue: METRIC_APP } },
          { key: "pathname", value: { stringValue: "/gallery" } },
        ]),
      ],
      PROD_HOST
    );

    expect(fetchMock).toHaveBeenCalled();
    expect(fetchCalls.length).toBeGreaterThanOrEqual(2);

    for (const call of fetchCalls) {
      expect(call.url).toBe("https://us.i.posthog.com/i/v1/metrics");
      const headers = call.init?.headers as Record<string, string>;
      expect(headers["Content-Type"]).toBe("application/json");
      expect(headers.Authorization).toBe(`Bearer ${TEST_KEY}`);
    }

    const payloads = allMetricPayloads(fetchCalls);
    const names = payloads.flatMap(flattenMetricNames);
    expect(names).toContain("app.api.requests");
    expect(names).toContain("app.api.duration_ms");
    expect(names).toContain("app.web.page_load_ms");

    const apiPayload = payloads[0];
    const apiAttrs = flattenAttributes(apiPayload);
    expect(apiAttrs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: "app",
          value: { stringValue: "storysummit" },
        }),
        expect.objectContaining({
          key: "route",
          value: { stringValue: "/api/waitlist" },
        }),
        expect.objectContaining({
          key: "status_class",
          value: { stringValue: "2xx" },
        }),
      ])
    );

    const pagePayload = payloads[payloads.length - 1];
    const pageAttrs = flattenAttributes(pagePayload);
    expect(pageAttrs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: "app",
          value: { stringValue: "storysummit" },
        }),
        expect.objectContaining({
          key: "pathname",
          value: { stringValue: "/gallery" },
        }),
      ])
    );

    // Counter is Sum/monotonic; duration/page load are histograms.
    const apiMetrics = (
      apiPayload.resourceMetrics as Array<{
        scopeMetrics: Array<{ metrics: Array<Record<string, unknown>> }>;
      }>
    )[0].scopeMetrics[0].metrics;
    const requests = apiMetrics.find((m) => m.name === "app.api.requests");
    const duration = apiMetrics.find((m) => m.name === "app.api.duration_ms");
    expect(requests?.sum).toBeTruthy();
    expect((requests?.sum as { isMonotonic: boolean }).isMonotonic).toBe(true);
    expect(duration?.histogram).toBeTruthy();
  });

  it("strips trailing slash from NEXT_PUBLIC_POSTHOG_HOST when building endpoint", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://eu.i.posthog.com/";

    const { getMetricsEndpoint, recordApiMetrics } = await import(
      "@/lib/posthog-metrics"
    );
    expect(getMetricsEndpoint()).toBe("https://eu.i.posthog.com/i/v1/metrics");

    await recordApiMetrics({
      route: "/api/book",
      status: 200,
      durationMs: 10,
      hostname: PROD_HOST,
    });
    expect(fetchCalls[0]?.url).toBe("https://eu.i.posthog.com/i/v1/metrics");
  });

  it("skips metrics export on localhost / 127.0.0.1 / *.vercel.app even with key set", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const {
      recordApiMetrics,
      captureWebPageLoadMetric,
      exportPostHogMetrics,
      buildCounterMetric,
    } = await import("@/lib/posthog-metrics");

    await recordApiMetrics({
      route: "/api/waitlist",
      status: 200,
      durationMs: 5,
      hostname: "localhost",
    });
    await recordApiMetrics({
      route: "/api/waitlist",
      status: 200,
      durationMs: 5,
      hostname: "127.0.0.1",
    });
    await recordApiMetrics({
      route: "/api/waitlist",
      status: 200,
      durationMs: 5,
      hostname: "storysummit-git-main.vercel.app",
    });
    await exportPostHogMetrics(
      [buildCounterMetric("app.api.requests", 1, [])],
      "preview.vercel.app"
    );

    const { __setPostHogHostnameOverrideForTests } = await import(
      "@/lib/posthog"
    );
    __setPostHogHostnameOverrideForTests("localhost");
    Object.defineProperty(document, "readyState", {
      configurable: true,
      get: () => "complete",
    });
    captureWebPageLoadMetric("/");
    expect(fetchMock).not.toHaveBeenCalled();

    await recordApiMetrics({
      route: "/api/waitlist",
      status: 200,
      durationMs: 5,
      hostname: "storyssummit.net",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("strictly excludes private routes and never attaches PII attributes", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const {
      isPageMetricsExcludedPath,
      isApiMetricsExcludedRoute,
      recordApiMetrics,
      captureWebPageLoadMetric,
      statusClassFromCode,
    } = await import("@/lib/posthog-metrics");

    expect(isPageMetricsExcludedPath("/admin")).toBe(true);
    expect(isPageMetricsExcludedPath("/admin/login")).toBe(true);
    expect(isPageMetricsExcludedPath("/login")).toBe(true);
    expect(isPageMetricsExcludedPath("/login/callback")).toBe(true);
    expect(isPageMetricsExcludedPath("/api/admin")).toBe(true);
    expect(isPageMetricsExcludedPath("/")).toBe(false);
    expect(isPageMetricsExcludedPath("/gallery")).toBe(false);

    expect(isApiMetricsExcludedRoute("/api/admin")).toBe(true);
    expect(isApiMetricsExcludedRoute("/api/admin/registrations")).toBe(true);
    expect(isApiMetricsExcludedRoute("/api/auth")).toBe(true);
    expect(isApiMetricsExcludedRoute("/api/auth/callback")).toBe(true);
    expect(isApiMetricsExcludedRoute("/api/waitlist")).toBe(false);
    expect(isApiMetricsExcludedRoute("/api/waitlist?email=a@b.com")).toBe(
      false
    );

    expect(statusClassFromCode(204)).toBe("2xx");
    expect(statusClassFromCode(404)).toBe("4xx");
    expect(statusClassFromCode(503)).toBe("5xx");

    await recordApiMetrics({
      route: "/api/admin/registrations",
      status: 200,
      durationMs: 5,
      hostname: PROD_HOST,
    });
    await recordApiMetrics({
      route: "/api/auth/session",
      status: 200,
      durationMs: 5,
      hostname: PROD_HOST,
    });
    expect(fetchMock).not.toHaveBeenCalled();

    // Public route with query string: route attr must be path-only (no query).
    await recordApiMetrics({
      route: "/api/verify-payment?payment_intent=pi_secret_abc&email=kid@x.com",
      status: 200,
      durationMs: 8,
      hostname: PROD_HOST,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const payload = parseBody(fetchCalls[0].init);
    const serialized = JSON.stringify(payload);

    expect(serialized).not.toMatch(/payment_intent/i);
    expect(serialized).not.toMatch(/kid@x\.com/i);
    expect(serialized).not.toMatch(/\?/);
    expect(serialized).not.toMatch(/email/i);
    expect(serialized).not.toMatch(/phone/i);
    expect(serialized).not.toMatch(/student/i);
    expect(serialized).not.toMatch(/user[_-]?id/i);
    expect(serialized).not.toMatch(/firstName|lastName|athlete/i);
    expect(serialized).not.toContain("pi_secret_abc");

    const attrs = flattenAttributes(payload);
    const keys = attrs.map((a) => a.key).sort();
    expect(keys).toEqual(["app", "app", "route", "route", "status_class", "status_class"]);
    for (const attr of attrs) {
      if (attr.key === "route") {
        expect(attr.value.stringValue).toBe("/api/verify-payment");
      }
    }

    // Excluded page paths must not emit even if capture is invoked.
    Object.defineProperty(document, "readyState", {
      configurable: true,
      get: () => "complete",
    });
    captureWebPageLoadMetric("/admin");
    captureWebPageLoadMetric("/login");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("waits for window load, defers duration via setTimeout(0), retains pathname, cleans up timer+listener", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    vi.useFakeTimers();

    let readyState = "interactive";
    Object.defineProperty(document, "readyState", {
      configurable: true,
      get: () => readyState,
    });

    const navEntry = {
      startTime: 0,
      loadEventEnd: 0,
      duration: 0,
    };
    vi.spyOn(performance, "getEntriesByType").mockImplementation(
      (type: string) => {
        if (type === "navigation") {
          return [navEntry as unknown as PerformanceNavigationTiming];
        }
        return [];
      }
    );

    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const setTimeoutSpy = vi.spyOn(window, "setTimeout");
    const clearTimeoutSpy = vi.spyOn(window, "clearTimeout");

    const { captureWebPageLoadMetric } = await import("@/lib/posthog-metrics");

    // Retain the initial public pathname from mount — not a later SPA path.
    const cleanup = captureWebPageLoadMetric("/gallery");

    expect(addSpy).toHaveBeenCalledWith("load", expect.any(Function));
    expect(fetchMock).not.toHaveBeenCalled();

    // Simulate SPA navigation before load completes — must NOT re-attribute.
    window.history.pushState({}, "", "/sponsors");
    expect(window.location.pathname).toBe("/sponsors");

    // Complete navigation timing, then fire load — duration read is deferred.
    navEntry.loadEventEnd = 487;
    navEntry.duration = 487;
    readyState = "complete";
    window.dispatchEvent(new Event("load"));

    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 0);
    expect(fetchMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(0);

    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const payload = parseBody(fetchCalls[0].init);
    const attrs = flattenAttributes(payload);
    expect(attrs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: "pathname",
          value: { stringValue: "/gallery" },
        }),
      ])
    );
    expect(JSON.stringify(payload)).not.toContain("/sponsors");

    expect(removeSpy).toHaveBeenCalledWith("load", expect.any(Function));

    // Explicit cleanup is idempotent after auto-cleanup on emit.
    cleanup();
    const removeLoadCalls = removeSpy.mock.calls.filter(
      (c) => c[0] === "load"
    ).length;
    expect(removeLoadCalls).toBeGreaterThanOrEqual(1);

    // If still waiting, cleanup must clear timer + listener without emitting.
    fetchCalls.length = 0;
    fetchMock.mockClear();
    readyState = "loading";
    navEntry.loadEventEnd = 0;
    navEntry.duration = 0;
    const cleanup2 = captureWebPageLoadMetric("/privacy");
    expect(addSpy.mock.calls.filter((c) => c[0] === "load").length).toBeGreaterThanOrEqual(2);
    cleanup2();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    window.dispatchEvent(new Event("load"));
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("defers duration read with setTimeout(0) when document.readyState is already complete", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    vi.useFakeTimers();
    Object.defineProperty(document, "readyState", {
      configurable: true,
      get: () => "complete",
    });
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([
      {
        startTime: 0,
        loadEventEnd: 210,
        duration: 210,
      } as unknown as PerformanceNavigationTiming,
    ]);
    const addSpy = vi.spyOn(window, "addEventListener");
    const setTimeoutSpy = vi.spyOn(window, "setTimeout");

    const { captureWebPageLoadMetric, readNavigationDurationMs } = await import(
      "@/lib/posthog-metrics"
    );
    expect(readNavigationDurationMs()).toBe(210);
    captureWebPageLoadMetric("/");

    expect(addSpy).not.toHaveBeenCalledWith("load", expect.any(Function));
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 0);
    expect(fetchMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(0);

    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const payload = parseBody(fetchCalls[0].init);
    expect(flattenMetricNames(payload)).toContain("app.web.page_load_ms");
    vi.useRealTimers();
  });

  it("fail-open short timeout (AbortController ≤1200ms) never rejects or breaks responses", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    vi.useFakeTimers();

    fetchMock.mockImplementation(
      (input: RequestInfo | URL, init?: RequestInit) => {
        fetchCalls.push({ url: String(input), init });
        return new Promise((_resolve, reject) => {
          const signal = init?.signal;
          if (!signal) return;
          const onAbort = () => {
            const err = new Error("Aborted");
            err.name = "AbortError";
            reject(err);
          };
          if (signal.aborted) {
            onAbort();
            return;
          }
          signal.addEventListener("abort", onAbort, { once: true });
        });
      }
    );

    const { withApiMetrics, METRICS_EXPORT_TIMEOUT_MS } = await import(
      "@/lib/posthog-metrics"
    );
    expect(METRICS_EXPORT_TIMEOUT_MS).toBeLessThanOrEqual(1200);

    const handler = withApiMetrics("/api/waitlist", async () => {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const pending = handler(
      new Request("https://storyssummit.net/api/waitlist", { method: "POST" })
    );

    // Advance just past the fail-open timeout; export must abort and swallow.
    await vi.advanceTimersByTimeAsync(METRICS_EXPORT_TIMEOUT_MS + 50);

    const response = await pending;
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const signal = fetchCalls[0]?.init?.signal;
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal?.aborted).toBe(true);
  });

  it("withApiMetrics records 5xx on thrown errors and rethrows without breaking fail-open export", async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY;
    const { withApiMetrics } = await import("@/lib/posthog-metrics");

    const handler = withApiMetrics("/api/book", async () => {
      throw new Error("boom");
    });

    await expect(
      handler(new Request("https://storyssummit.net/api/book", { method: "POST" }))
    ).rejects.toThrow("boom");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const payload = parseBody(fetchCalls[0].init);
    const attrs = flattenAttributes(payload);
    expect(attrs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: "status_class",
          value: { stringValue: "5xx" },
        }),
        expect.objectContaining({
          key: "route",
          value: { stringValue: "/api/book" },
        }),
      ])
    );
  });
});
