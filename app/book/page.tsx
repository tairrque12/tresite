import { BookConsultationForm } from "@/components/BookConsultationForm";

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
    title: "Mentorship",
    detail:
      "A resource athletes can reach out to for the rest of their lives",
  },
] as const;

export default function BookPage() {
  return (
    <main id="top" className="book">
      <section className="page-hero">
        <div className="ss-wrap">
          <h1 className="ss-display">
            Book a <span>1-on-1</span>
          </h1>
          <p className="ss-lead">
            For one athlete, a whole team, or a school. Clifford Story, III
            coaches quarterbacks and receivers year-round: in person around
            Lanett, on Zoom, or at your place.
          </p>
        </div>
      </section>

      <section className="ss-section">
        <div className="ss-wrap book-grid">
          <BookConsultationForm />

          <div className="book-intro">
            <h2 className="ss-display">What you can work on</h2>
            <dl className="book-focus" aria-label="Session focuses">
              {focuses.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>

            <h2 className="ss-display">What happens next</h2>
            <ol className="book-next">
              <li>Send your request. It takes about a minute.</li>
              <li>
                Clifford responds within 24 hours to confirm your session and
                discuss pricing.
              </li>
              <li>You pick in person, virtual film review, or travel.</li>
            </ol>

            <p className="direct">
              Prefer email?{" "}
              <a href="mailto:cliffstoryiii@gmail.com">
                cliffstoryiii@gmail.com
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
