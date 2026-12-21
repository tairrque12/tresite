"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { handlePostHogPathChange, initPostHog } from "@/lib/posthog";
import { captureWebPageLoadMetric } from "@/lib/posthog-metrics";

/**
 * Client-only PostHog loader (official array.js snippet, no npm package).
 * No-ops when NEXT_PUBLIC_POSTHOG_KEY is unset (local / preview / CI).
 */
export function PostHogAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    initPostHog(pathname);
    // Initial document navigation only — retain mount pathname for page_load_ms.
    const stopPageLoadMetric = captureWebPageLoadMetric(pathname);
    return () => {
      stopPageLoadMetric();
    };
    // Intentionally once on mount — subsequent SPA navigations are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!pathname) return;
    handlePostHogPathChange(pathname);
  }, [pathname]);

  return null;
}
