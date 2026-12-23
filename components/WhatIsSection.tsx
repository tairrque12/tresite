import {
  CharacterDiagram,
  DropBackDiagram,
  HuddleDiagram,
  RouteTreeDiagram,
} from "@/components/Diagrams";

const plays = [
  {
    title: "QB Training",
    description:
      "Footwork, throwing mechanics, pocket presence, and reading defenses.",
    Diagram: DropBackDiagram,
  },
  {
    title: "WR Training",
    description:
      "Route running, catching technique, release moves, and building chemistry with quarterbacks.",
    Diagram: RouteTreeDiagram,
  },
  {
    title: "Leadership",
    description:
      "Decision-making, communication, team motivation, and what it means to lead on and off the field.",
    Diagram: HuddleDiagram,
  },
  {
    title: "Character",
    description:
      "Faith, discipline, accountability. The part of the game that still matters when the season is over.",
    Diagram: CharacterDiagram,
  },
];

export function WhatIsSection() {
  return (
    <section className="ss-section plays" id="about" aria-labelledby="pillars-heading">
      <div className="ss-wrap">
        <div className="ss-head">
          <h2 id="pillars-heading" className="ss-display">
            More than just drills
          </h2>
          <p>
            The Summit is a one-day intensive for quarterbacks and wide
            receivers. We coach the position,
            then we coach the person playing it.
          </p>
        </div>

        <div className="play-list">
          {plays.map(({ title, description, Diagram }) => (
            <article key={title} className="play" data-testid="track-card">
              <h3>{title}</h3>
              <p>{description}</p>
              <Diagram />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
