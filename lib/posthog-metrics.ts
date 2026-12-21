import {
  DEFAULT_POSTHOG_HOST,
  POSTHOG_APP_PROPERTY,
  getPostHogHost,
  getPostHogKey,
} from "@/lib/posthog";

export const METRICS_EXPORT_TIMEOUT_MS = 1200;
export const METRIC_APP = POSTHOG_APP_PROPERTY;
export const METRIC_API_REQUESTS = "app.api.requests";
export const METRIC_API_DURATION_MS = "app.api.duration_ms";
export const METRIC_WEB_PAGE_LOAD_MS = "app.web.page_load_ms";

/** Private / admin / auth paths — never emit page-load metrics. */
const PAGE_METRICS_EXCLUDED_ROOTS = [
  "/admin",
  "/login",
  "/owner",
  "/deleted",
  "/directory",
  "/auth",
  "/api",
] as const;

/** API route prefixes that must never emit request metrics. */
const API_METRICS_EXCLUDED_PREFIXES = ["/api/admin", "/api/auth"] as const;

type OtLpAttribute = {
  key: string;
  value: { stringValue: string };
};

type OtLpMetric = {
  name: string;
  unit?: string;
  sum?: {
    aggregationTemporality: number;
    isMonotonic: boolean;
    dataPoints: Array<{
      timeUnixNano: string;
      asInt: string;
      attributes: OtLpAttribute[];
    }>;
  };
  histogram?: {
    aggregationTemporality: number;
    dataPoints: Array<{
      timeUnixNano: string;
      count: string;
      sum: number;
      attributes: OtLpAttribute[];
    }>;
  };
};

export type OtLpExportBody = {
  resourceMetrics: Array<{
    resource: {
      attributes: OtLpAttribute[];
    };
    scopeMetrics: Array<{
      scope: { name: string };
      metrics: OtLpMetric[];
    }>;
  }>;
};

type ApiHandler = (
  request: Request,
  context?: unknown
) => Promise<Response> | Response;

function normalizePathname(
  pathname: string | null | undefined
): string | undefined {
  if (!pathname) return undefined;
  const withoutQuery = pathname.split("?")[0] ?? "";
  const withoutHash = withoutQuery.split("#")[0] ?? "";
  if (!withoutHash) return undefined;
  if (withoutHash.length > 1 && withoutHash.endsWith("/")) {
    return withoutHash.slice(0, -1);
  }
  return withoutHash;
}

function matchesRoot(
  pathname: string | null | undefined,
  roots: readonly string[]
): boolean {
  const path = normalizePathname(pathname);
  if (!path) return false;
  return roots.some((root) => path === root || path.startsWith(`${root}/`));
}

function stringAttr(key: string, value: string): OtLpAttribute {
  return { key, value: { stringValue: value } };
}

function nowUnixNano(): string {
  return `${BigInt(Date.now()) * BigInt(1_000_000)}`;
}

/**
 * Status class buckets only — never raw status codes that could encode
 * sensitive flows. Returns "2xx" | "3xx" | "4xx" | "5xx" | "1xx".
 */
export function statusClassFromCode(status: number): string {
  if (!Number.isFinite(status) || status < 100) return "5xx";
  const hundreds = Math.floor(status / 100);
  return `${hundreds}xx`;
}

/** True when page-load metrics must not fire for this pathname. */
export function isPageMetricsExcludedPath(
  pathname: string | null | undefined
): boolean {
  return matchesRoot(pathname, PAGE_METRICS_EXCLUDED_ROOTS);
}

/**
 * True when API request metrics must not fire for this route.
 * Accepts path-only values (query strings are stripped).
 */
export function isApiMetricsExcludedRoute(
  route: string | null | undefined
): boolean {
  const path = normalizePathname(route);
  if (!path) return true;
  if (!path.startsWith("/api")) return true;
  return API_METRICS_EXCLUDED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

/** Metrics endpoint: `${host}/i/v1/metrics` with trailing slash stripped. */
export function getMetricsEndpoint(): string {
  const host = (getPostHogHost() || DEFAULT_POSTHOG_HOST).replace(/\/+$/, "");
  return `${host}/i/v1/metrics`;
}

export function buildCounterMetric(
  name: string,
  value: number,
  attributes: OtLpAttribute[],
  timeUnixNano = nowUnixNano()
): OtLpMetric {
  return {
    name,
    unit: "1",
    sum: {
      aggregationTemporality: 1,
      isMonotonic: true,
      dataPoints: [
        {
          timeUnixNano,
          asInt: String(Math.max(0, Math.round(value))),
          attributes,
        },
      ],
    },
  };
}

export function buildHistogramMetric(
  name: string,
  valueMs: number,
  attributes: OtLpAttribute[],
  timeUnixNano = nowUnixNano()
): OtLpMetric {
  const safe = Number.isFinite(valueMs) && valueMs >= 0 ? valueMs : 0;
  return {
    name,
    unit: "ms",
    histogram: {
      aggregationTemporality: 1,
      dataPoints: [
        {
          timeUnixNano,
          count: "1",
          sum: safe,
          attributes,
        },
      ],
    },
  };
}

export function buildOtLpExportBody(metrics: OtLpMetric[]): OtLpExportBody {
  return {
    resourceMetrics: [
      {
        resource: {
          attributes: [stringAttr("service.name", METRIC_APP)],
        },
        scopeMetrics: [
          {
            scope: { name: "storysummit-metrics" },
            metrics,
          },
        ],
      },
    ],
  };
}

/**
 * Fail-open OTLP/JSON export. Never throws. Aborts at ≤1200ms so serverless
 * responses are not held open. No-ops when the project key is unset.
 */
export async function exportPostHogMetrics(
  metrics: OtLpMetric[]
): Promise<void> {
  const key = getPostHogKey();
  if (!key) return;
  if (!metrics.length) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), METRICS_EXPORT_TIMEOUT_MS);

  try {
    await fetch(getMetricsEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(buildOtLpExportBody(metrics)),
      signal: controller.signal,
      keepalive: true,
    });
  } catch {
    // Fail open: network / abort / parse errors must never break the app.
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Emit `app.api.requests` + `app.api.duration_ms` for a public API route.
 * Awaits the fail-open export so Vercel serverless can flush before freeze.
 */
export async function recordApiMetrics(options: {
  route: string;
  status: number;
  durationMs: number;
}): Promise<void> {
  if (!getPostHogKey()) return;

  const route = normalizePathname(options.route);
  if (!route || isApiMetricsExcludedRoute(route)) return;

  const statusClass = statusClassFromCode(options.status);
  const attrs = [
    stringAttr("app", METRIC_APP),
    stringAttr("route", route),
    stringAttr("status_class", statusClass),
  ];

  await exportPostHogMetrics([
    buildCounterMetric(METRIC_API_REQUESTS, 1, attrs),
    buildHistogramMetric(METRIC_API_DURATION_MS, options.durationMs, attrs),
  ]);
}

/**
 * Wrap a Next.js App Router handler so request count + duration metrics are
 * flushed (fail-open, ≤1200ms) before the response is returned.
 */
export function withApiMetrics(route: string, handler: ApiHandler): ApiHandler {
  return async (request, context) => {
    const started = Date.now();
    try {
      const response = await handler(request, context);
      await recordApiMetrics({
        route,
        status: response.status,
        durationMs: Date.now() - started,
      });
      return response;
    } catch (error) {
      await recordApiMetrics({
        route,
        status: 500,
        durationMs: Date.now() - started,
      });
      throw error;
    }
  };
}

function readNavigationLoadMs(): number | null {
  if (typeof performance === "undefined") return null;
  const entries = performance.getEntriesByType?.(
    "navigation"
  ) as PerformanceNavigationTiming[] | undefined;
  const nav = entries?.[0];
  if (!nav) return null;
  if (
    typeof nav.loadEventEnd !== "number" ||
    !Number.isFinite(nav.loadEventEnd) ||
    nav.loadEventEnd <= 0
  ) {
    return null;
  }
  const start =
    typeof nav.startTime === "number" && Number.isFinite(nav.startTime)
      ? nav.startTime
      : 0;
  const duration = nav.loadEventEnd - start;
  return duration >= 0 ? duration : null;
}

async function emitPageLoadMetric(
  pathname: string,
  durationMs: number
): Promise<void> {
  const path = normalizePathname(pathname);
  if (!path || isPageMetricsExcludedPath(path)) return;

  await exportPostHogMetrics([
    buildHistogramMetric(METRIC_WEB_PAGE_LOAD_MS, durationMs, [
      stringAttr("app", METRIC_APP),
      stringAttr("pathname", path),
    ]),
  ]);
}

/**
 * Capture `app.web.page_load_ms` for the initial public document navigation.
 *
 * Retains the pathname passed at call time (never a later SPA route).
 * If `document.readyState !== "complete"`, waits for `window` `load` so
 * `loadEventEnd` is populated, then removes the listener.
 */
export function captureWebPageLoadMetric(
  pathname: string | null | undefined
): () => void {
  if (!getPostHogKey()) return () => undefined;
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => undefined;
  }

  const retainedPath = normalizePathname(pathname);
  if (!retainedPath || isPageMetricsExcludedPath(retainedPath)) {
    return () => undefined;
  }

  let cleanedUp = false;
  let onLoad: (() => void) | null = null;

  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    if (onLoad) {
      window.removeEventListener("load", onLoad);
      onLoad = null;
    }
  };

  const tryEmit = () => {
    const durationMs = readNavigationLoadMs();
    if (durationMs == null) return;
    cleanup();
    void emitPageLoadMetric(retainedPath, durationMs);
  };

  if (document.readyState === "complete") {
    tryEmit();
    return cleanup;
  }

  onLoad = () => {
    tryEmit();
  };
  window.addEventListener("load", onLoad);
  return cleanup;
}
