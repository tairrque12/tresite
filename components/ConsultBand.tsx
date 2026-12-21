import Link from "next/link";

const focuses = [
  {
    title: "QB Development",
    detail: "Mechanics, footwork, reads, and decision-making",
  },
  {
    title: "WR Training",
    detail: "Route running, releases, catching, and separation",
  },
  {
    title: "Leadership & Life",
    detail:
      "Character, faith, and how to carry yourself on and off the field",
  },
  {
    title: "Formats",
    detail:
      "In-person in the Lanett, AL area · Virtual Zoom film review · Travel to your location",
  },
];

export function ConsultBand() {
  return (
    <section
      className="ss-section ss-section-obs home-consult"
      id="book"
      aria-labelledby="consult-heading"
    >
      <div className="ss-wrap home-consult-grid">
        <div>
          <p className="ss-eyebrow">Year-round training</p>
          <h2 id="consult-heading" className="ss-display">
            Book a 1-on-1
            <br />
            consultation
          </h2>
          <p className="ss-lead">
            Whether you&apos;re an individual athlete, a team, or a school
            looking to bring elite QB and WR training to your program —
            Clifford Story, III is available year-round.
          </p>
          <Link className="ss-btn ss-btn-primary" href="/book">
            Book a Consultation →
          </Link>
          <p className="note">
            Clifford Story, III will respond within 24 hours to confirm your
            session and discuss pricing.
          </p>
        </div>

        <div className="home-formats" aria-label="Consultation focus areas">
          {focuses.map((item) => (
            <div key={item.title}>
              <b>{item.title}</b>
              <span>{item.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
