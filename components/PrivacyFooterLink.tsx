"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Minimal privacy link for non-admin routes. Self-contained so it merges
 * cleanly with the upcoming Design Team footer redesign.
 */
export function PrivacyFooterLink() {
  const pathname = usePathname() ?? "/";

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  return (
    <footer
      aria-label="Site privacy"
      className="w-full border-t border-[#1e6b3a]/40 bg-black"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-4 md:px-8">
        <Link
          href="/privacy"
          className="font-display text-[12px] tracking-[0.2em] text-gray-500 transition-colors hover:text-white"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}
