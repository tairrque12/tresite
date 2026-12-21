const pillars = [
  {
    number: "01",
    title: "QB Training",
    description:
      "Footwork, throwing mechanics, pocket presence, and reading defenses with coaches who've played at the highest levels.",
  },
  {
    number: "02",
    title: "WR Training",
    description:
      "Route running, catching technique, release moves, and building chemistry with quarterbacks.",
  },
  {
    number: "03",
    title: "Leadership",
    description:
      "Decision-making, communication, team motivation, and what it means to lead on and off the field.",
  },
  {
    number: "04",
    title: "Character",
    description:
      "Faith, discipline, accountability, and building the mental foundation that separates good from great.",
  },
];

export function WhatIsSection() {
  return (
    <section
      className="ss-section ss-section-obs"
      id="about"
      aria-labelledby="pillars-heading"
    >
      <div className="ss-wrap">
        <div className="home-sec-head">
          <div>
            <p className="ss-eyebrow">What is Signal Caller Summit</p>
            <h2 id="pillars-heading" className="ss-display">
              More than
              <br />
              just drills
            </h2>
          </div>
          <p>
            A one-day intensive camp designed for quarterbacks and wide
            receivers who want more than just drills. We combine elite-level
            football training with leadership development and character building
            — because the best players are built from the inside out.
          </p>
        </div>

        <div className="home-pillars">
          {pillars.map((pillar) => (
            <article
              key={pillar.number}
              className="home-pillar"
              data-testid="track-card"
            >
              <div className="num">{pillar.number}</div>
              <div>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
