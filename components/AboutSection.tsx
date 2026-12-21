import Image from "next/image";

const stats = [
  { value: "4x", label: "Lanett HS Records" },
  { value: "D1", label: "Level of Training" },
  { value: "QB + WR", label: "Positions Coached" },
  { value: "Life", label: "Mentor Relationship" },
];

export function AboutSection() {
  return (
    <section
      className="ss-section ss-section-char"
      id="founder"
      aria-labelledby="founder-heading"
    >
      <div className="ss-wrap">
        <div className="home-founder">
          <figure>
            <Image
              src="/images/web-tre-by-himself-.jpg"
              alt="Clifford Story, III on the field"
              width={900}
              height={1125}
              sizes="(max-width: 900px) 100vw, 40vw"
              className="ss-photo-img"
            />
          </figure>

          <div>
            <p className="ss-eyebrow" id="founder-heading">
              Founder · Clifford Story, III
            </p>
            <blockquote data-testid="quote">
              “I take pride in being someone these kids can reach out to — not
              only as an example, but as a resource they can have for the rest
              of their lives.”
            </blockquote>
            <cite>— Clifford Story, III, Founder</cite>
            <p className="bio">
              Tuskegee University · Construction Science &amp; Management ·
              Project Engineer, Atlanta, GA · Lanett HS Records Holder. “I do it
              because people did it for me.”
            </p>
            <div className="home-creds">
              {stats.map((stat) => (
                <div key={stat.label} data-testid="stat-card">
                  <b>{stat.value}</b>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
