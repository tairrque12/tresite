"use client";

import Link from "next/link";
import { captureBookCta } from "@/lib/posthog";

const formats = [
  { title: "In person", detail: "On the field in the Lanett, AL area." },
  { title: "On Zoom", detail: "Virtual film review and mechanics, from anywhere." },
  { title: "At your place", detail: "Clifford travels to your team, school, or city." },
];

export function ConsultBand() {
  return (
    <section className="ss-section consult" id="book" aria-labelledby="consult-heading">
      <div className="ss-wrap consult-grid">
        <div>
          <h2 id="consult-heading" className="ss-display">
            Don’t wait for camp
          </h2>
          <p className="ss-lead">
            Clifford trains athletes, teams, and schools all year. Tell him
            what you’re working on and he’ll respond within 24 hours to set it
            up and talk pricing.
          </p>
          <Link
            className="ss-btn ss-btn-dark"
            href="/book"
            onClick={() => captureBookCta("consult")}
          >
            Book a 1-on-1
          </Link>
        </div>
        <dl className="consult-formats">
          {formats.map((format) => (
            <div key={format.title}>
              <dt>{format.title}</dt>
              <dd>{format.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
