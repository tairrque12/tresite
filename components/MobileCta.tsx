"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { captureWaitlistCta } from "@/lib/posthog";

/** Thumb-reach waitlist button on phones. Hidden while the hero's own button,
 *  the drill, the waitlist form, or the footer is on screen. */
export function MobileCta() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setShow(visible.size === 0);
    });
    document
      .querySelectorAll(".hero, .drill, #waitlist, .site-footer")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mobile-cta" data-show={show} inert={show ? undefined : ("" as unknown as boolean)}>
      <Link
        className="ss-btn"
        href="/#waitlist"
        onClick={() => captureWaitlistCta("mobile_cta")}
      >
        Join the waitlist
      </Link>
    </div>
  );
}
