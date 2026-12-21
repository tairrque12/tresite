import Image from "next/image";
import Link from "next/link";

const photoAlbums2026 = [
  {
    n: "01",
    meta: "Google Drive",
    name: "Google Drive Photos",
    url: "https://drive.google.com/drive/folders/1mQw6ur_gbYbTlh-sR7KpL7JY7n-PKuwy",
  },
  {
    n: "02",
    meta: "Pixieset album",
    name: "Captured by Cecii",
    url: "https://capturedbycecii.pixieset.com/storyssignalcallersummit/#",
  },
  {
    n: "03",
    meta: "Pixieset album",
    name: "Visions by Swint",
    url: "https://visionsbyswint10.pixieset.com/storysignalcallersummit/",
  },
] as const;

type FieldPhoto = {
  src: string;
  alt: string;
  objectPosition: string;
  className?: string;
  caption?: string;
  priority?: boolean;
};

const fieldPhotos: FieldPhoto[] = [
  {
    src: "/images/web-group-pic.jpg",
    alt: "Story's Signal Caller Summit athletes, coaches, and families gathered on the field",
    caption: "Signal Caller Summit · Lanett, AL",
    className: "hero-tile",
    objectPosition: "50% 30%",
    priority: true,
  },
  {
    src: "/images/web-mp4.jpg",
    alt: "Athletes in helmets and Summit shirts on the practice field",
    className: "tall",
    objectPosition: "50% 40%",
  },
  {
    src: "/images/web-mp3.jpg",
    alt: "Athletes in Summit shirts standing together",
    className: "tall",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/web-mp1.jpg",
    alt: "Coaches and athletes talking during a training session",
    className: "wide",
    objectPosition: "50% 35%",
  },
  {
    src: "/images/web-mp5.jpg",
    alt: "Athlete walking across the field with a football",
    className: "tall",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/web-tre-with-one-guy.jpg",
    alt: "Clifford Story, III with a Summit participant",
    className: "wide",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/web-mp2.jpg",
    alt: "Athlete holding a football on the field",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/web-tre-with-family.jpg",
    alt: "Clifford Story, III with family members at the Summit",
    className: "wide",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/web-tre-with-3-people.jpg",
    alt: "Clifford Story, III with two Summit participants",
    className: "wide",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/web-tre-by-himself-.jpg",
    alt: "Clifford Story, III, founder, holding a football on the field",
    className: "m-wide",
    objectPosition: "50% 20%",
  },
];

export default function GalleryPage() {
  return (
    <main id="top">
      <section className="ss-page-hero">
        <div className="ss-wrap g-hero">
          <div>
            <p className="ss-eyebrow">Gallery · Inside the Summit</p>
            <h1 className="ss-display">
              <span>Story&apos;s</span> <span>Signal Caller</span>{" "}
              <span className="em">Summit</span>
            </h1>
          </div>
          <p className="ss-lead">
            Real moments from Signal Caller Summit — athletes, coaches, and
            families on the field in Lanett, AL.
          </p>
        </div>
      </section>

      <section
        className="ss-section ss-section-char"
        aria-labelledby="albums-h"
      >
        <div className="ss-wrap">
          <div className="albums-head">
            <h2 className="ss-display" id="albums-h">
              2026 photo albums
            </h2>
            <p className="ss-eyebrow plain">Full galleries</p>
          </div>
          <div className="albums">
            {photoAlbums2026.map((album) => (
              <a
                key={album.n}
                className="album"
                href={album.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`album-${album.n}`}
              >
                <span className="ico" aria-hidden="true">
                  {album.n}
                </span>
                <span>
                  <small>{album.meta}</small>
                  <b>{album.name}</b>
                </span>
                <span className="go" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="ss-section ss-section-obs" aria-labelledby="field-h">
        <div className="ss-wrap">
          <div className="g-sec-head">
            <div>
              <p className="ss-eyebrow">From the field</p>
              <h2 className="ss-display" id="field-h">
                On the field
                <br />
                in Lanett
              </h2>
            </div>
            <p>
              Training, competition, and community — the people who make Signal
              Caller Summit more than just drills.
            </p>
          </div>
          <div className="g-grid" data-testid="field-photo-grid">
            {fieldPhotos.map((photo) => (
              <figure
                key={photo.src}
                className={photo.className}
                data-testid="gallery-photo"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={1200}
                  height={800}
                  className="g-photo-img"
                  style={{ objectPosition: photo.objectPosition }}
                  sizes="(max-width: 899px) 100vw, 50vw"
                  priority={photo.priority ?? false}
                />
                {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section
        className="ss-section ss-section-char"
        aria-labelledby="g-cta-h"
      >
        <div className="ss-wrap">
          <div className="g-close-cta">
            <div>
              <p className="ss-eyebrow">Next Summit waitlist</p>
              <h2 className="ss-display" id="g-cta-h">
                Be first when
                <br />
                the next summit opens
              </h2>
              <p className="ss-lead">
                Signal Caller Summit 2026 is complete. Join the waitlist and be
                the first to know when registration opens for the next summit.
              </p>
            </div>
            <Link
              className="ss-btn ss-btn-primary"
              href="/#waitlist"
              data-testid="gallery-waitlist-cta"
            >
              Join Next Summit Waitlist
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
