import Image from "next/image";

const facts = [
  { term: "At Lanett High", detail: "4x school record holder" },
  { term: "College", detail: "Tuskegee University, Construction Science & Management" },
  { term: "Day job", detail: "Project engineer in Atlanta, GA" },
  { term: "Coaches", detail: "Quarterbacks and wide receivers, year-round" },
];

export function AboutSection() {
  return (
    <section className="founder" id="founder" aria-labelledby="founder-heading">
      <div className="ss-wrap founder-grid">
        <div className="founder-photo">
          <Image
            src="/images/cut-founder.webp"
            alt="Clifford Story, III on the field holding a football"
            width={831}
            height={1968}
            sizes="(max-width: 899px) 60vw, 420px"
          />
        </div>

        <div className="founder-copy">
          <blockquote data-testid="quote">
            “I take pride in being someone these kids can reach out to, not
            only as an example, but as a resource they can have for the rest
            of their lives.”
          </blockquote>
          <h2 id="founder-heading">Clifford Story, III, Founder</h2>
          <p className="founder-why">
            Ask him why he runs a camp and the answer is short: “I do it
            because people did it for me.”
          </p>
          <dl className="founder-facts">
            {facts.map((fact) => (
              <div key={fact.term} data-testid="founder-fact">
                <dt>{fact.term}</dt>
                <dd>{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
