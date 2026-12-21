import { BookConsultationForm } from "@/components/BookConsultationForm";

const focuses = [
  {
    n: "01",
    title: "QB Development",
    detail: "Mechanics, footwork, reads, and decision-making",
  },
  {
    n: "02",
    title: "WR Training",
    detail: "Route running, releases, catching, and separation",
  },
  {
    n: "03",
    title: "Leadership & Life",
    detail:
      "Character, faith, and how to carry yourself on and off the field",
  },
  {
    n: "04",
    title: "Mentorship",
    detail:
      "A resource athletes can reach out to for the rest of their lives",
  },
] as const;

export default function BookPage() {
  return (
    <main id="top">
      <section className="ss-page-hero">
        <div className="ss-wrap book-grid">
          <div className="book-intro">
            <p className="ss-eyebrow">Year-round training</p>
            <h1 className="ss-display">
              <span>Book a 1-on-1</span> <span className="em">Consultation</span>
            </h1>
            <p className="ss-lead">
              Whether you&apos;re an individual athlete, a team, or a school
              looking to bring elite QB and WR training to your program —
              Clifford Story, III is available year-round. Tell us what
              you&apos;re working on and he&apos;ll follow up to plan your
              session.
            </p>

            <div className="book-focus" aria-label="Session focuses">
              {focuses.map((item) => (
                <div key={item.n}>
                  <span className="n">{item.n}</span>
                  <div>
                    <b>{item.title}</b>
                    <span>{item.detail}</span>
                  </div>
                </div>
              ))}
            </div>

            <p className="book-formats-line">
              <b>Formats:</b> In-person in the Lanett, AL area · Virtual Zoom
              film review · Travel to your location
            </p>

            <div className="book-next">
              <h2>What happens next</h2>
              <ol>
                <li>
                  <b>01</b>
                  <span>Send your request — it takes about a minute.</span>
                </li>
                <li>
                  <b>02</b>
                  <span>
                    Clifford Story, III responds within 24 hours to confirm your
                    session and discuss pricing.
                  </span>
                </li>
                <li>
                  <b>03</b>
                  <span>
                    Pick the format that fits: in-person, virtual film review,
                    or travel.
                  </span>
                </li>
              </ol>
            </div>

            <p className="book-direct">
              Prefer email?{" "}
              <a href="mailto:cliffstoryiii@gmail.com">
                cliffstoryiii@gmail.com
              </a>
            </p>
          </div>

          <BookConsultationForm />
        </div>
      </section>
    </main>
  );
}
