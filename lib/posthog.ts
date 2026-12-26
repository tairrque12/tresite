export const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";
export const POSTHOG_APP_PROPERTY = "storysummit" as const;

/** Production hosts that may emit PostHog capture + metrics when the key is set. */
export const POSTHOG_CAPTURE_HOSTS = [
  "storyssummit.net",
  "www.storyssummit.net",
] as const;

const PII_PROPERTY_KEYS = [
  "email",
  "phone",
  "name",
  "dob",
  "address",
  "message",
  "notes",
] as const;

const URL_PROPERTY_KEYS = [
  "$current_url",
  "$referrer",
  "$session_entry_url",
  "$session_entry_referrer",
] as const;

const EXCLUDED_ROOTS = [
  "/admin",
  "/login",
  "/owner",
  "/deleted",
  "/directory",
  "/auth",
  "/api",
] as const;

const NO_REPLAY_ROOTS = [
  "/register",
  "/book",
  "/sponsors/checkout",
  "/sponsors/success",
] as const;

/** `$exception` events are also dropped on youth/payment no-replay routes. */
const EXCEPTION_BLOCKED_ROOTS = [...EXCLUDED_ROOTS, ...NO_REPLAY_ROOTS] as const;

const EMAIL_RE =
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE =
  /(?:\+?1[-.\s]*)?(?:\(?\d{3}\)?[-.\s]*)?\d{3}[-.\s]*\d{4}\b/g;
const STRIPE_QUERY_PARAM_RE =
  /([?&])(payment_intent(?:_client_secret)?)=[^&#\s]*/gi;
const EMBEDDED_URL_RE = /https?:\/\/[^\s"'<>]+/gi;
/** Relative paths with query/hash embedded in free-text exception messages. */
const EMBEDDED_RELATIVE_URL_RE =
  /(^|[\s("'[=])(\/[^\s"'<>?#]+(?:\?[^\s"'<>#]*)?(?:#[^\s"'<>]*)?)/g;

const SESSION_RECORDING_ALLOWED = [
  "/",
  "/gallery",
  "/sponsors",
  "/privacy",
] as const;

export type PostHogCaptureEvent = {
  event?: string;
  properties?: Record<string, unknown> | null;
};

type PostHogClient = {
  init: (key: string, config: Record<string, unknown>) => void;
  capture: (event: string, properties?: Record<string, unknown>) => void;
  register: (properties: Record<string, unknown>) => void;
  stopSessionRecording: () => void;
  startSessionRecording: () => void;
  opt_out_capturing: () => void;
  opt_in_capturing: () => void;
  has_opted_out_capturing: () => boolean;
  __SV?: number;
};

declare global {
  interface Window {
    posthog?: PostHogClient & Array<unknown>;
    __storysummitPostHogInitialized?: boolean;
  }
}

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

/**
 * Direct process.env.NEXT_PUBLIC_POSTHOG_KEY read so Next.js statically
 * inlines the value into client bundles. Never alias via `env = process.env`.
 */
export function getPostHogKey(): string | null {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  return key ? key : null;
}

/**
 * Direct process.env.NEXT_PUBLIC_POSTHOG_HOST read (defaults to US cloud).
 */
export function getPostHogHost(): string {
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  return host || DEFAULT_POSTHOG_HOST;
}

/**
 * True only for StorySummit production hosts. Non-production hosts
 * (`localhost`, `127.0.0.1`, `*.vercel.app`, unknown) never capture.
 */
export function isPostHogCaptureHost(
  hostname: string | null | undefined
): boolean {
  if (!hostname) return false;
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  if (!host) return false;
  if (host === "localhost" || host === "127.0.0.1") return false;
  if (host.endsWith(".vercel.app")) return false;
  return (POSTHOG_CAPTURE_HOSTS as readonly string[]).includes(host);
}

/**
 * Optional hostname override for Vitest (jsdom cannot redefine
 * `location.hostname`). Production code never sets this.
 */
let hostnameOverrideForTests: string | null | undefined = undefined;

/** @internal Vitest only — pass `undefined` to clear. */
export function __setPostHogHostnameOverrideForTests(
  hostname: string | null | undefined
): void {
  hostnameOverrideForTests = hostname;
}

/** Resolve hostname from an explicit value, else the browser location. */
export function resolvePostHogHostname(
  hostname?: string | null
): string | null {
  if (hostname != null && hostname !== "") return hostname;
  if (hostnameOverrideForTests !== undefined) return hostnameOverrideForTests;
  if (typeof window !== "undefined") return window.location.hostname;
  return null;
}

/**
 * Key set AND production host. Optional hostname is for server/API callers;
 * clients fall back to `window.location.hostname`.
 */
export function shouldCapturePostHog(hostname?: string | null): boolean {
  if (!getPostHogKey()) return false;
  return isPostHogCaptureHost(resolvePostHogHostname(hostname));
}

/** Stamp `app: "storysummit"` onto event properties (mutates a shallow copy). */
export function ensurePostHogAppProperty(
  properties: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  return {
    ...(properties && typeof properties === "object" ? properties : {}),
    app: POSTHOG_APP_PROPERTY,
  };
}

export function isPostHogExcludedPath(
  pathname: string | null | undefined
): boolean {
  return matchesRoot(pathname, EXCLUDED_ROOTS);
}

export function isPostHogNoReplayPath(
  pathname: string | null | undefined
): boolean {
  return matchesRoot(pathname, NO_REPLAY_ROOTS);
}

export function isPostHogExceptionBlockedPath(
  pathname: string | null | undefined
): boolean {
  return matchesRoot(pathname, EXCEPTION_BLOCKED_ROOTS);
}

export function isPostHogSessionRecordingAllowedPath(
  pathname: string | null | undefined
): boolean {
  const path = normalizePathname(pathname);
  if (!path) return false;
  if (isPostHogExcludedPath(path) || isPostHogNoReplayPath(path)) return false;
  return (SESSION_RECORDING_ALLOWED as readonly string[]).includes(path);
}

/** Strip query strings and hash fragments from analytics URLs. */
export function stripUrlQueryAndHash(url: string): string {
  try {
    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://storyssummit.net";
    const parsed = new URL(url, base);
    parsed.search = "";
    parsed.hash = "";
    // Preserve relative-looking inputs as path-only when they started relative.
    if (url.startsWith("/") && !url.startsWith("//")) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
    }
    return parsed.toString();
  } catch {
    return url.split("?")[0]?.split("#")[0] || url;
  }
}

/** Alias of stripUrlQueryAndHash (existing call sites/tests). */
export function sanitizeAnalyticsUrl(url: string): string {
  return stripUrlQueryAndHash(url);
}

/**
 * Heatmap URL keys must not retain excluded or youth/payment route URLs
 * (even with query strings), and surviving keys must have query/hash stripped.
 */
function isPostHogHeatmapBlockedPath(
  pathname: string | null | undefined
): boolean {
  return (
    isPostHogExcludedPath(pathname) || isPostHogNoReplayPath(pathname)
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function mergeHeatmapEntries(
  existing: unknown,
  incoming: unknown
): unknown {
  if (Array.isArray(existing) && Array.isArray(incoming)) {
    return [...existing, ...incoming];
  }
  if (existing === undefined) return incoming;
  if (incoming === undefined) return existing;
  if (Array.isArray(existing)) return [...existing, incoming];
  if (Array.isArray(incoming)) return [existing, ...incoming];
  return [existing, incoming];
}

/**
 * Rebuild `$heatmap_data` so URL object keys never leak Stripe/youth query
 * params or excluded/sensitive pathnames.
 * Returns null when every entry was dropped.
 */
export function sanitizeHeatmapData(
  heatmapData: Record<string, unknown>
): Record<string, unknown> | null {
  const rebuilt: Record<string, unknown> = {};

  for (const [rawUrl, entry] of Object.entries(heatmapData)) {
    const path = pathnameFromUrl(rawUrl);
    if (isPostHogHeatmapBlockedPath(path)) {
      continue;
    }

    const sanitizedKey = stripUrlQueryAndHash(rawUrl);
    const sanitizedPath = pathnameFromUrl(sanitizedKey);
    if (isPostHogHeatmapBlockedPath(sanitizedPath)) {
      continue;
    }

    rebuilt[sanitizedKey] = mergeHeatmapEntries(rebuilt[sanitizedKey], entry);
  }

  return Object.keys(rebuilt).length > 0 ? rebuilt : null;
}

function isHeatmapOnlyEvent(eventName: string | undefined): boolean {
  return (
    eventName === "$heatmap" ||
    eventName === "$$heatmap" ||
    eventName === "$heatmap_data"
  );
}

function pathnameFromUrl(url: unknown): string | undefined {
  if (typeof url !== "string" || !url) return undefined;
  try {
    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://storyssummit.net";
    return new URL(url, base).pathname;
  } catch {
    return normalizePathname(url);
  }
}

function stripPiiProperties(
  properties: Record<string, unknown>
): Record<string, unknown> {
  const cleaned: Record<string, unknown> = { ...properties };
  for (const key of PII_PROPERTY_KEYS) {
    delete cleaned[key];
  }
  return cleaned;
}

/**
 * Scrub emails, phones, Stripe payment query params, and query/hash fragments
 * from free-form strings (exception messages / values). Also strips query/hash
 * from embedded absolute and relative URLs so encoded youth PII in query
 * params never leaks.
 */
export function scrubSensitiveText(value: string): string {
  let next = value.replace(STRIPE_QUERY_PARAM_RE, "$1$2=REDACTED");
  next = next.replace(EMAIL_RE, "[REDACTED_EMAIL]");
  next = next.replace(PHONE_RE, "[REDACTED_PHONE]");
  next = next.replace(EMBEDDED_URL_RE, (url) => stripUrlQueryAndHash(url));
  next = next.replace(
    EMBEDDED_RELATIVE_URL_RE,
    (_match, prefix: string, path: string) =>
      `${prefix}${stripUrlQueryAndHash(path)}`
  );

  // Whole-string path-only values (no whitespace) may still carry query/hash.
  if (
    !/\s/.test(next) &&
    (next.includes("?") || next.includes("#")) &&
    !/^https?:\/\//i.test(next)
  ) {
    next = stripUrlQueryAndHash(next);
  }

  return next;
}

/**
 * Path-aware scrubber for stack-frame `filename` / `abs_path` / `url`.
 * Strips query/hash, emails, and Stripe params without applying free-text
 * phone redaction (which would corrupt Next.js numeric chunk hashes like
 * `/_next/static/chunks/12345678-abcd.js`).
 */
export function scrubStackFramePath(value: string): string {
  let next = value.replace(STRIPE_QUERY_PARAM_RE, "$1$2=REDACTED");
  next = next.replace(EMAIL_RE, "[REDACTED_EMAIL]");

  if (
    !/\s/.test(next) &&
    (next.includes("?") || next.includes("#") || /^https?:\/\//i.test(next))
  ) {
    next = stripUrlQueryAndHash(next);
  }

  return next;
}

function scrubExceptionFrame(
  frame: Record<string, unknown>
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...frame };
  for (const key of ["filename", "abs_path", "url"] as const) {
    const value = next[key];
    if (typeof value === "string") {
      next[key] = scrubStackFramePath(value);
    }
  }
  return next;
}

function scrubExceptionEntry(
  entry: Record<string, unknown>
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...entry };

  if (typeof next.value === "string") {
    next.value = scrubSensitiveText(next.value);
  }
  if (typeof next.type === "string") {
    next.type = scrubSensitiveText(next.type);
  }

  const stacktrace = next.stacktrace;
  if (isPlainObject(stacktrace)) {
    const frames = stacktrace.frames;
    if (Array.isArray(frames)) {
      next.stacktrace = {
        ...stacktrace,
        frames: frames.map((frame) =>
          isPlainObject(frame) ? scrubExceptionFrame(frame) : frame
        ),
      };
    }
  }

  return next;
}

/**
 * Deep-scrub `$exception` payload fields while preserving the SDK ingest
 * token at `properties.token`.
 */
export function sanitizeExceptionProperties(
  properties: Record<string, unknown>
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...properties };
  const token = next.token;

  if (typeof next.$exception_message === "string") {
    next.$exception_message = scrubSensitiveText(next.$exception_message);
  }

  if (Array.isArray(next.$exception_list)) {
    next.$exception_list = next.$exception_list.map((entry) =>
      isPlainObject(entry) ? scrubExceptionEntry(entry) : entry
    );
  }

  // Youth/form PII keys must never ride along on exception events.
  const withoutPii = stripPiiProperties(next);

  // Preserve top-level SDK token required by posthog-js ingest.
  if (token !== undefined) {
    withoutPii.token = token;
  }

  return withoutPii;
}

function sanitizeUrlProperties(
  properties: Record<string, unknown>
): Record<string, unknown> {
  const cleaned: Record<string, unknown> = { ...properties };

  for (const key of URL_PROPERTY_KEYS) {
    const value = cleaned[key];
    if (typeof value === "string") {
      cleaned[key] = stripUrlQueryAndHash(value);
    }
  }

  for (const [key, value] of Object.entries(cleaned)) {
    if (typeof value !== "string") continue;
    if (URL_PROPERTY_KEYS.includes(key as (typeof URL_PROPERTY_KEYS)[number])) {
      continue;
    }
    if (
      key.toLowerCase().includes("url") &&
      (value.includes("?") || value.includes("#") || /^https?:\/\//i.test(value))
    ) {
      cleaned[key] = stripUrlQueryAndHash(value);
    }
  }

  return cleaned;
}

function applyHeatmapDataSanitization(
  eventName: string | undefined,
  properties: Record<string, unknown>
): Record<string, unknown> | null {
  if (!Object.prototype.hasOwnProperty.call(properties, "$heatmap_data")) {
    return properties;
  }

  const raw = properties.$heatmap_data;
  const next = { ...properties };

  if (!isPlainObject(raw)) {
    delete next.$heatmap_data;
    if (isHeatmapOnlyEvent(eventName)) {
      return null;
    }
    return next;
  }

  const sanitized = sanitizeHeatmapData(raw);
  if (!sanitized) {
    delete next.$heatmap_data;
    if (isHeatmapOnlyEvent(eventName)) {
      return null;
    }
    return next;
  }

  next.$heatmap_data = sanitized;
  return next;
}

export function filterPostHogBeforeSend(
  event: PostHogCaptureEvent | null | undefined
): PostHogCaptureEvent | null {
  if (!event) return null;

  const windowPath =
    typeof window !== "undefined" ? window.location.pathname : undefined;
  const eventPath = event.properties?.$pathname;
  const eventPathname =
    typeof eventPath === "string" ? eventPath : undefined;
  const currentUrlPath = pathnameFromUrl(event.properties?.$current_url);
  const isExceptionEvent = event.event === "$exception";

  if (isExceptionEvent) {
    if (
      isPostHogExceptionBlockedPath(windowPath) ||
      isPostHogExceptionBlockedPath(eventPathname) ||
      isPostHogExceptionBlockedPath(currentUrlPath)
    ) {
      return null;
    }
  } else if (
    isPostHogExcludedPath(windowPath) ||
    isPostHogExcludedPath(eventPathname) ||
    isPostHogExcludedPath(currentUrlPath)
  ) {
    return null;
  }

  // Preserve SDK ingest token across all scrubbing steps.
  const sdkToken =
    event.properties && typeof event.properties === "object"
      ? event.properties.token
      : undefined;

  let properties: Record<string, unknown> = ensurePostHogAppProperty(
    event.properties && typeof event.properties === "object"
      ? stripPiiProperties(event.properties)
      : {}
  );
  if (isExceptionEvent) {
    properties = sanitizeExceptionProperties(properties);
  }
  properties = sanitizeUrlProperties(properties);
  // Fallback stamp: every surviving event carries app, even if register()
  // had not yet applied (e.g. early $opt_in / $pageview).
  properties = ensurePostHogAppProperty(properties);

  const withHeatmaps = applyHeatmapDataSanitization(event.event, properties);
  if (!withHeatmaps) {
    return null;
  }

  if (sdkToken !== undefined) {
    withHeatmaps.token = sdkToken;
  }

  return {
    ...event,
    properties: withHeatmaps,
  };
}

export function applyPostHogRoutePolicy(
  posthog: PostHogClient,
  pathname: string | null | undefined
): void {
  if (isPostHogExcludedPath(pathname)) {
    posthog.stopSessionRecording?.();
    posthog.opt_out_capturing?.();
    return;
  }

  posthog.opt_in_capturing?.();

  if (isPostHogSessionRecordingAllowedPath(pathname)) {
    posthog.startSessionRecording?.();
  } else {
    posthog.stopSessionRecording?.();
  }
}

/**
 * Official PostHog JS snippet (array.js loader). Do not add posthog-js to
 * package.json — this injects the lightweight stub that queues calls until
 * array.js loads.
 */
function ensurePostHogSnippet(): PostHogClient {
  if (typeof window === "undefined") {
    throw new Error("PostHog can only initialize in the browser");
  }

  if (window.posthog && typeof window.posthog.init === "function") {
    return window.posthog;
  }

  const posthogBootstrap = ((
    f: Document,
    b: Window & { posthog?: PostHogClient }
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const e: any = b.posthog || [];
    if (e.__SV) return e;

    b.posthog = e;
    e._i = [];
    e.init = function (
      token: string,
      config: Record<string, unknown>,
      name?: string
    ) {
      function assignStub(target: PostHogClient, method: string) {
        const parts = method.split(".");
        let cursor: Record<string, unknown> = target as unknown as Record<
          string,
          unknown
        >;
        let methodName = method;
        if (parts.length === 2) {
          cursor = cursor[parts[0]] as Record<string, unknown>;
          methodName = parts[1];
        }
        cursor[methodName] = function (...args: unknown[]) {
          (target as unknown as unknown[]).push([method, ...args]);
        };
      }

      const script = f.createElement("script");
      script.type = "text/javascript";
      script.crossOrigin = "anonymous";
      script.async = true;
      script.dataset.storysummitPosthog = "true";
      const apiHost = String(config.api_host || DEFAULT_POSTHOG_HOST);
      script.src =
        apiHost.replace(".i.posthog.com", "-assets.i.posthog.com") +
        "/static/array.js";
      const firstScript = f.getElementsByTagName("script")[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        (f.head || f.body || f.documentElement).appendChild(script);
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let instance: any = e;
      if (name !== undefined) {
        instance = e[name] = [];
      } else {
        name = "posthog";
      }

      instance.people = instance.people || [];
      instance.toString = function (this: unknown, skipStub?: boolean) {
        let label = "posthog";
        if (name !== "posthog") label += `.${name}`;
        if (!skipStub) label += " (stub)";
        return label;
      };
      instance.people.toString = function () {
        return `${instance.toString(1)}.people (stub)`;
      };

      const methods =
        "init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_out_capturing debug".split(
          " "
        );

      for (const method of methods) {
        assignStub(instance, method);
      }

      e._i.push([token, config, name]);
    };
    e.__SV = 1;
    return e as PostHogClient;
  })(document, window);

  return posthogBootstrap;
}

export function initPostHog(
  pathname?: string | null
): boolean {
  const key = getPostHogKey();
  if (!key) return false;
  if (typeof window === "undefined") return false;
  if (!shouldCapturePostHog()) return false;
  if (window.__storysummitPostHogInitialized) return true;

  const currentPath =
    pathname ??
    (typeof window !== "undefined" ? window.location.pathname : "/");

  const posthog = ensurePostHogSnippet();
  const initConfig: Record<string, unknown> = {
    api_host: getPostHogHost(),
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: true,
    capture_heatmaps: true,
    capture_exceptions: true,
    session_recording: {
      // Owner request: record the public site and interactions unmasked.
      // Password fields stay masked. /admin/* remains excluded from replay.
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
    before_send: filterPostHogBeforeSend,
    loaded: (client: PostHogClient) => {
      // Register before route policy / opt-in so early SDK events carry app.
      client.register?.({ app: POSTHOG_APP_PROPERTY });
      const path =
        typeof window !== "undefined" ? window.location.pathname : currentPath;
      if (!isPostHogExcludedPath(path)) {
        applyPostHogRoutePolicy(client, path);
      }
    },
  };

  if (isPostHogNoReplayPath(currentPath) || isPostHogExcludedPath(currentPath)) {
    initConfig.disable_session_recording = true;
  }

  // Register immediately after init (queued on the stub) so the first
  // processed events — including $pageview / $opt_in — inherit app.
  posthog.init(key, initConfig);
  posthog.register({ app: POSTHOG_APP_PROPERTY });
  window.__storysummitPostHogInitialized = true;
  return true;
}

export const WAITLIST_PLACEMENTS = [
  "nav",
  "mobile_menu",
  "hero",
  "gallery",
  "footer",
  "mobile_cta",
  "drill",
] as const;

export type WaitlistPlacement = (typeof WAITLIST_PLACEMENTS)[number];

export const BOOK_PLACEMENTS = [
  "nav",
  "mobile_menu",
  "footer",
  "consult",
] as const;

export type BookPlacement = (typeof BOOK_PLACEMENTS)[number];

const WAITLIST_PLACEMENT_STORAGE_KEY = "storysummit_waitlist_placement";

function isWaitlistPlacement(value: string | null): value is WaitlistPlacement {
  return (
    value !== null &&
    (WAITLIST_PLACEMENTS as readonly string[]).includes(value)
  );
}

/** Remember the last waitlist CTA so a later signup can record that source. */
export function rememberWaitlistPlacement(placement: WaitlistPlacement): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(WAITLIST_PLACEMENT_STORAGE_KEY, placement);
  } catch {
    // Private mode / blocked storage should not break the waitlist flow.
  }
}

export function readWaitlistPlacement(): WaitlistPlacement | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.sessionStorage.getItem(WAITLIST_PLACEMENT_STORAGE_KEY);
    return isWaitlistPlacement(value) ? value : null;
  } catch {
    return null;
  }
}

export function captureWaitlistCta(placement: WaitlistPlacement): void {
  rememberWaitlistPlacement(placement);
  capturePostHogEvent("waitlist_cta_clicked", { placement });
}

export function captureBookCta(placement: BookPlacement): void {
  capturePostHogEvent("book_cta_clicked", { placement });
}

export function capturePostHogEvent(
  name: string,
  properties?: Record<string, string | number | boolean | null>
): void {
  if (!shouldCapturePostHog()) return;
  if (typeof window === "undefined") return;
  if (isPostHogExcludedPath(window.location.pathname)) return;

  const posthog = window.posthog;
  if (!posthog || typeof posthog.capture !== "function") return;

  posthog.capture(
    name,
    ensurePostHogAppProperty(
      properties as Record<string, unknown> | undefined
    ) as Record<string, string | number | boolean | null>
  );
}

export function handlePostHogPathChange(
  pathname: string | null | undefined
): void {
  if (!shouldCapturePostHog()) return;
  if (typeof window === "undefined") return;

  const posthog = window.posthog;
  if (!posthog) return;

  if (isPostHogExcludedPath(pathname)) {
    posthog.stopSessionRecording?.();
    posthog.opt_out_capturing?.();
    return;
  }

  applyPostHogRoutePolicy(posthog, pathname);

  if (typeof posthog.capture === "function" && pathname) {
    const sanitizedUrl = stripUrlQueryAndHash(
      `${window.location.origin}${normalizePathname(pathname) || "/"}`
    );
    posthog.capture(
      "$pageview",
      ensurePostHogAppProperty({
        $pathname: normalizePathname(pathname) || pathname,
        $current_url: sanitizedUrl,
      })
    );
  }
}
