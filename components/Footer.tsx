"use client";

import Link from "next/link";
import Image from "next/image";
import { captureBookCta, captureWaitlistCta } from "@/lib/posthog";

export function Footer() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="ss-wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Image
              src="/images/logo-trim.png"
              alt="Story's Signal Caller Summit logo"
              width={120}
              height={125}
            />
            <div>
              <b>
                Story&apos;s Signal
                <br />
                Caller Summit
              </b>
              <span>Quarterbacks &amp; wide receivers</span>
            </div>
          </div>

          <div className="foot-col">
            <h2>Explore</h2>
            <Link href="/#about">About</Link>
            <Link href="/#drill">Timing drill</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/sponsors">Sponsors</Link>
            <Link href="/book" onClick={() => captureBookCta("footer")}>
              Book
            </Link>
            <Link href="/privacy">Privacy</Link>
          </div>

          <div className="foot-col">
            <h2>Next Summit</h2>
            <Link href="/#waitlist" onClick={() => captureWaitlistCta("footer")}>
              Join Waitlist
            </Link>
            <Link href="/book" onClick={() => captureBookCta("footer")}>
              Book a Consultation
            </Link>
            <Link href="/sponsors#partner">Partner for Next Summit</Link>
          </div>

          <div className="foot-col">
            <h2>Contact</h2>
            <a href="mailto:cliffstoryiii@gmail.com">cliffstoryiii@gmail.com</a>
            <p>Lanett, AL</p>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© 2026 Story&apos;s Signal Caller Summit</span>
          <span>Partnered with Sweet Feet Academy</span>
        </div>
      </div>
    </footer>
  );
}
