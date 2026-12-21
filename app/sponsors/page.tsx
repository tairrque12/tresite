import Image from "next/image";
import Link from "next/link";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";

type SponsorTier = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  badge?: string;
  featured?: boolean;
  benefits: string[];
};

const tiers: SponsorTier[] = [
  {
    id: "platinum",
    name: "Platinum",
    subtitle: "The MVP Sponsor",
    price: 250,
    badge: "Limited to 5",
    featured: true,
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

const pillars = [
  {
    n: "01",
    title: "Reach families who value excellence",
    body: "Get visibility with families who value excellence, faith, and community.",
  },
  {
    n: "02",
    title: "Fund youth development",
    body: "Your sponsorship directly funds youth development in Lanett, AL.",
  },
  {
    n: "03",
    title: "Be seen at the Summit",
    body: "Logo, signage, social media, and ceremony recognition — depending on your level.",
  },
] as const;

export default function SponsorsPage() {
  return (
    <main id="top">
      <section className="ss-page-hero">
        <div className="ss-wrap sp-hero-grid">
          <div>
            <p className="ss-eyebrow">Sponsorship · Next Summit</p>
            <h1 className="ss-display">
              <span>Invest in the</span>{" "}
              <span className="em">Next Generation</span>
            </h1>
            <p className="ss-lead">
              Your sponsorship puts your brand in front of athletes, families,
              and community members while directly funding youth development in
              Lanett, AL.
            </p>
            <div className="sp-actions">
              <a className="ss-btn ss-btn-primary" href="#levels">
                See Sponsorship Levels →
              </a>
              <a className="ss-btn ss-btn-ghost" href="#inquiry">
                Ask a Question
              </a>
            </div>
            <p className="sp-meta">
              <span>
                Partnered with <b>Sweet Feet Academy</b>
              </span>
              <span>Lanett, AL</span>
            </p>
          </div>
          <figure className="ss-photo-frame">
            <Image
              src="/images/web-tre-with-3-people.jpg"
              alt="Clifford Story, III with two Summit participants wearing Story's Signal Caller Summit shirts"
              width={1200}
              height={800}
              className="ss-photo-img"
              priority
            />
            <figcaption className="ss-photo-tag">
              Signal Caller Summit · Lanett, AL
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        className="ss-section ss-section-char"
        aria-labelledby="impact-h"
      >
        <div className="ss-wrap">
          <div className="sp-sec-head">
            <div>
              <p className="ss-eyebrow">Why sponsor</p>
              <h2 className="ss-display" id="impact-h">
                Your brand.
                <br />
                Their future.
              </h2>
            </div>
            <p>
              Partner with a camp that&apos;s shaping young athletes across the
              Southeast. Every level of support helps young quarterbacks and
              wide receivers grow on and off the field.
            </p>
          </div>
          <div className="sp-why">
            {pillars.map((pillar) => (
              <div key={pillar.n}>
                <small>{pillar.n}</small>
                <b>{pillar.title}</b>
                <span>{pillar.body}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="ss-section ss-section-obs"
        id="levels"
        aria-labelledby="levels-h"
      >
        <div className="ss-wrap">
          <div className="sp-tiers-head">
            <h2 className="ss-display" id="levels-h">
              Choose your level
            </h2>
            <p className="ss-eyebrow">Five ways to partner</p>
          </div>
          <div className="sp-tiers">
            {tiers.map((tier) => (
              <article
                key={tier.id}
                className={tier.featured ? "sp-tier top" : "sp-tier"}
                data-testid={`tier-${tier.id}`}
              >
                {tier.badge ? <span className="badge">{tier.badge}</span> : null}
                <h3>{tier.name}</h3>
                <p className="tag">{tier.subtitle}</p>
                <p className="price">
                  ${tier.price}
                  <small>.00</small>
                </p>
                <ul>
                  {tier.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
                <Link
                  href={`/sponsors/checkout?tier=${tier.id}`}
                  data-testid={`cta-${tier.id}`}
                  className={
                    tier.featured
                      ? "ss-btn ss-btn-primary"
                      : "ss-btn ss-btn-ghost"
                  }
                >
                  Become a {tier.name} Sponsor
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="ss-section ss-section-char"
        id="partner"
        aria-labelledby="partner-h"
      >
        <div className="ss-wrap">
          <div className="sp-partner">
            <div className="sp-spot" data-testid="sweet-feet-spotlight">
              <small>Current partner</small>
              <b>
                Sweet Feet
                <br />
                Academy
              </b>
              <p>Proud partner of Story&apos;s Signal Caller Summit.</p>
            </div>
            <div>
              <p className="ss-eyebrow">Partners</p>
              <h2 className="ss-display" id="partner-h">
                Become a Next-Summit Partner
              </h2>
              <p className="ss-lead">
                Put your organization alongside Sweet Feet Academy at the next
                Signal Caller Summit. Different idea? Want to donate equipment,
                meals, or something else? We&apos;re open to it — reach out
                directly and let&apos;s make it work.
              </p>
              <a className="ss-btn ss-btn-primary" href="#inquiry">
                Partner for Next Summit →
              </a>
              <p className="alt">
                Prefer email? Contact Tre to sponsor:{" "}
                <a href="mailto:cliffstoryiii@gmail.com">
                  cliffstoryiii@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="ss-section ss-section-obs"
        id="inquiry"
        aria-labelledby="inq-h"
      >
        <div className="ss-wrap sp-inq">
          <div>
            <p className="ss-eyebrow">Sponsor inquiry</p>
            <h2 className="ss-display" id="inq-h">
              Let&apos;s talk about
              <br />
              your sponsorship
            </h2>
            <p className="ss-lead">
              Tell us about your business or organization and the level
              you&apos;re considering. We&apos;ll follow up with next steps for
              the Next Summit.
            </p>
          </div>
          <SponsorInquiryForm />
        </div>
      </section>
    </main>
  );
}
