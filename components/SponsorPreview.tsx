import Link from "next/link";

const tiers = [
  { price: "$250", name: "Platinum", featured: true },
  { price: "$150", name: "Gold" },
  { price: "$100", name: "Silver" },
  { price: "$50", name: "Bronze" },
  { price: "$25", name: "Friend" },
];

export function SponsorPreview() {
  return (
    <section
      className="ss-section ss-section-char"
      id="sponsors"
      aria-labelledby="sponsors-heading"
    >
      <div className="ss-wrap home-sp-prev">
        <div>
          <p className="ss-eyebrow">Sponsor the Next Summit</p>
          <h2 id="sponsors-heading" className="ss-display">
            Invest in the
            <br />
            next generation
          </h2>
          <p className="ss-lead">
            Your sponsorship puts your brand in front of athletes, families, and
            community members while directly funding youth development in
            Lanett, AL.
          </p>
          <div className="actions">
            <Link className="ss-btn ss-btn-primary" href="/sponsors">
              See Sponsorship Levels →
            </Link>
          </div>
        </div>

        <div className="home-tier-strip" aria-label="Sponsorship levels">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={tier.featured ? "tier-platinum" : undefined}
            >
              <b>{tier.price}</b>
              <span>{tier.name}</span>
            </div>
          ))}
          <div className="partner-cell">
            <small>Current partner</small>
            <strong>Sweet Feet Academy</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
