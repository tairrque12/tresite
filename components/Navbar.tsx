"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/#about", label: "About", match: "about" },
  { href: "/gallery", label: "Gallery", match: "gallery" },
  { href: "/sponsors", label: "Sponsors", match: "sponsors" },
  { href: "/book", label: "Book", match: "book" },
] as const;

function isActive(pathname: string, match: string) {
  if (match === "about") return pathname === "/";
  return pathname === `/${match}` || pathname.startsWith(`/${match}/`);
}

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  return (
    <header className="site-header">
      <div className="ss-wrap nav">
        <Link href="/" className="brand" aria-label="Story's Signal Caller Summit home">
          <Image
            src="/images/logo-trim.png"
            alt="Story's Signal Caller Summit logo"
            width={46}
            height={48}
            className="h-auto w-10 md:w-[46px]"
            priority
          />
          <span className="brand-text">
            Story&apos;s Signal Caller
            <small>Summit · Lanett, AL</small>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.match) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Link
            href="/#waitlist"
            className="ss-btn ss-btn-primary ss-btn-sm nav-cta-desktop"
          >
            Join Waitlist
          </Link>
          <Link
            href="/#waitlist"
            className="ss-btn ss-btn-primary ss-btn-sm nav-cta-mobile"
            onClick={() => setIsMenuOpen(false)}
          >
            Join Waitlist
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-drawer"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <i aria-hidden="true" />
            <i aria-hidden="true" />
            <i aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="mobile-drawer"
        className="drawer"
        data-testid="mobile-menu"
        data-open={isMenuOpen}
        hidden={!isMenuOpen}
      >
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="drawer-link"
            data-testid={`mobile-${link.match}`}
            aria-current={isActive(pathname, link.match) ? "page" : undefined}
            onClick={() => setIsMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <Link
          href="/#waitlist"
          className="ss-btn ss-btn-primary"
          onClick={() => setIsMenuOpen(false)}
        >
          Join Waitlist
        </Link>
      </div>
    </header>
  );
}
