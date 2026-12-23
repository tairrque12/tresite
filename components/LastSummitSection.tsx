import Image from "next/image";
import Link from "next/link";

const facts = [
  { term: "When", detail: "July 18, 2026" },
  { term: "Where", detail: "Story Field at Morgan Washburn Stadium, Lanett" },
  { term: "Who", detail: "QBs and WRs, 6th to 12th grade" },
  { term: "Cost", detail: "$25" },
];

const photos = [
  { src: "/images/web-tre-with-one-guy.jpg", w: 2000, h: 1333, alt: "Clifford Story, III with his arm around a Summit athlete, both in camp shirts" },
  { src: "/images/web-mp3.jpg", w: 2000, h: 1334, alt: "An athlete and a coach side by side near the check-in tent" },
  { src: "/images/web-tre-with-family.jpg", w: 2000, h: 1333, alt: "Clifford Story, III with family members at the Summit" },
  { src: "/images/web-mp4.jpg", w: 1774, h: 1368, alt: "Players in gold helmets jogging past a coach carrying a blocking pad" },
  { src: "/images/web-tre-with-3-people.jpg", w: 2000, h: 1333, alt: "Clifford Story, III with two Summit coaches in camp shirts" },
  { src: "/images/web-mp1.jpg", w: 2000, h: 1333, alt: "A coach working hands-on with a player during practice" },
];

export function LastSummitSection() {
  return (
    <section className="ss-section last" id="last-summit" aria-labelledby="last-heading">
      <div className="ss-wrap">
        <div className="ss-head">
          <h2 id="last-heading" className="ss-display">
            The last one looked like this
          </h2>
          <p>
            The next date, place, and price aren’t set yet. The waitlist hears
            first. Until then, here’s what 2026 was.
          </p>
        </div>
        <dl className="last-facts">
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="last-reel" role="region" aria-label="Photos, scrolls sideways" tabIndex={0}>
        {photos.map((photo) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.w}
            height={photo.h}
            sizes="(max-width: 899px) 86vw, 640px"
          />
        ))}
      </div>
      <div className="ss-wrap">
        <Link className="ss-btn ss-btn-dark" href="/gallery">
          Find your photos
        </Link>
      </div>
    </section>
  );
}
