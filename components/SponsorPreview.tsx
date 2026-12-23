import Link from "next/link";

const tiers = [
  { price: "$250", name: "Platinum", gets: "Logo on the camp shirt" },
  { price: "$150", name: "Gold", gets: "Logo on event signage" },
  { price: "$100", name: "Silver", gets: "Name on event signage" },
  { price: "$50", name: "Bronze", gets: "Name on the sponsor board" },
  { price: "$25", name: "Friend", gets: "Name on the sponsor board" },
];

export function SponsorPreview() {
  return (
    <section className="ss-section sponsor-prev" id="sponsors" aria-labelledby="sponsors-heading">
      <div className="ss-wrap sponsor-prev-grid">
        <div>
          <h2 id="sponsors-heading" className="ss-display">
            Put your name behind these kids
          </h2>
          <p className="ss-lead">
            Sponsors directly fund youth development in Lanett. Sweet Feet
            Academy is already in.
          </p>
          <Link className="ss-btn" href="/sponsors">
            See Sponsorship Levels
          </Link>
        </div>
        <ul className="sponsor-rows" aria-label="Sponsorship levels">
          {tiers.map((tier) => (
            <li key={tier.name}>
              <Link href={`/sponsors#${tier.name.toLowerCase()}`}>
                <b>{tier.price}</b>
                <span>
                  <strong>{tier.name}</strong>
                  <small>{tier.gets}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
