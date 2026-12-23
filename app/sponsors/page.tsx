"use client";

import Image from "next/image";
import Link from "next/link";
import { SponsorMockup } from "@/components/SponsorMockup";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";
import { capturePostHogEvent } from "@/lib/posthog";

type SponsorTier = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  badge?: string;
  benefits: string[];
};

const tiers: SponsorTier[] = [
  {
    id: "platinum",
    name: "Platinum",
    subtitle: "The MVP Sponsor",
    price: 250,
    badge: "Limited to 5",
    benefits: [
      "Business logo featured on official Summit T-shirts",
      "Premier logo placement on all event marketing materials",
      "Logo displayed on event banner and signage",
      "Featured Sponsor Spotlight on social media",
      "Recognition during opening and closing ceremonies",
      "Opportunity to provide items for participant bags",
      "Certificate of Appreciation",
    ],
  },
  {
    id: "gold",
    name: "Gold",
    subtitle: "The Leadership Sponsor",
    price: 150,
    benefits: [
      "Logo displayed on event signage",
      "Recognition on social media",
      "Recognition during the event",
      "Opportunity to provide items for participant bags",
      "Certificate of Appreciation",
    ],
  },
  {
    id: "silver",
    name: "Silver",
    subtitle: "The Team Builder Sponsor",
    price: 100,
    benefits: [
      "Business name displayed on event signage",
      "Social media recognition",
      "Recognition during the event",
      "Certificate of Appreciation",
    ],
  },
  {
    id: "bronze",
    name: "Bronze",
    subtitle: "The Future Sponsor",
    price: 50,
    benefits: [
      "Name listed on sponsor board",
      "Social media recognition",
      "Certificate of Appreciation",
    ],
  },
  {
    id: "friend",
    name: "Friend",
    subtitle: "Community Supporter",
    price: 25,
    benefits: [
      "Name listed on sponsor board",
      "Recognition in event materials",
    ],
  },
];

export default function SponsorsPage() {
  const [platinum, ...rest] = tiers;

  return (
    <main id="top" className="sponsors">
      <section className="page-hero sp-hero">
        <div className="ss-wrap sp-hero-grid">
          <div>
            <h1 className="ss-display">
              Invest in the <span>Next Generation</span>
            </h1>
            <p className="ss-lead">
              Your sponsorship directly funds youth development in Lanett, AL,
              and puts your name in front of the families who show up for it.
              Levels run from $25 to $250.
            </p>
            <div className="sp-actions">
              <a className="ss-btn" href="#levels">
                See Sponsorship Levels
              </a>
              <a className="ss-textlink" href="#inquiry">
                Ask a question
              </a>
            </div>
          </div>
          <Image
            src="/images/web-tre-with-3-people.jpg"
            alt="Clifford Story, III with two Summit coaches wearing Story's Signal Caller Summit shirts"
            width={2000}
            height={1333}
            sizes="(max-width: 899px) 100vw, 640px"
            priority
          />
        </div>
      </section>

      <section className="ss-section" id="preview" aria-labelledby="mock-h">
        <div className="ss-wrap">
          <SponsorMockup />
        </div>
      </section>

      <section className="ss-section sp-levels" id="levels" aria-labelledby="levels-h">
        <div className="ss-wrap">
          <h2 className="ss-display" id="levels-h">
            Choose your level
          </h2>

          <article className="sp-top" id="platinum" data-testid="tier-platinum">
            <div>
              <h3>{platinum.name}</h3>
              <p className="tag">{platinum.subtitle}</p>
              <p className="price">${platinum.price}</p>
              <p className="badge">{platinum.badge}</p>
              <Link
                href="/sponsors/checkout?tier=platinum"
                data-testid="cta-platinum"
                className="ss-btn"
                onClick={() =>
                  capturePostHogEvent("sponsor_tier_clicked", {
                    tier: "platinum",
                    source: "tiers",
                  })
                }
              >
                Become a Platinum Sponsor
              </Link>
            </div>
            <ul>
              {platinum.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </article>

          <div className="sp-rows">
            {rest.map((tier) => (
              <article key={tier.id} id={tier.id} data-testid={`tier-${tier.id}`}>
                <p className="price">${tier.price}</p>
                <div>
                  <h3>{tier.name}</h3>
                  <p className="tag">{tier.subtitle}</p>
                </div>
                <ul>
                  {tier.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
                <Link
                  href={`/sponsors/checkout?tier=${tier.id}`}
                  data-testid={`cta-${tier.id}`}
                  className="ss-btn ss-btn-dark"
                  onClick={() =>
                    capturePostHogEvent("sponsor_tier_clicked", {
                      tier: tier.id,
                      source: "tiers",
                    })
                  }
                >
                  Become a {tier.name} Sponsor
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-partner" id="partner" aria-labelledby="partner-h">
        <div className="ss-wrap sp-partner-grid">
          <p className="sp-spot" data-testid="sweet-feet-spotlight">
            <span>Current partner</span>
            <b>Sweet Feet Academy</b>
          </p>
          <div>
            <h2 className="ss-display" id="partner-h">
              Partner with the next Summit
            </h2>
            <p className="ss-lead">
              Want to donate equipment, meals, or something else? Clifford is
              open to it. Reach out and work it out with him directly.
            </p>
          </div>
        </div>
      </section>

      <section className="ss-section" id="inquiry" aria-labelledby="inq-h">
        <div className="ss-wrap sp-inq">
          <div>
            <h2 className="ss-display" id="inq-h">
              Talk to Clifford
            </h2>
            <p className="ss-lead">
              Tell him about your business and the level you’re considering.
              He’ll follow up with next steps for the next Summit.
            </p>
            <p className="direct">
              Prefer email?{" "}
              <a href="mailto:cliffstoryiii@gmail.com">
                cliffstoryiii@gmail.com
              </a>
            </p>
          </div>
          <SponsorInquiryForm />
        </div>
      </section>
    </main>
  );
}
