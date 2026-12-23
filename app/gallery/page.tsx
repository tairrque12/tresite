"use client";

import Link from "next/link";
import { PhotoWall, type WallPhoto } from "@/components/PhotoWall";
import { capturePostHogEvent, captureWaitlistCta } from "@/lib/posthog";

const photoAlbums2026 = [
  {
    n: "01",
    meta: "On Google Drive",
    name: "Google Drive Photos",
    url: "https://drive.google.com/drive/folders/1mQw6ur_gbYbTlh-sR7KpL7JY7n-PKuwy",
    album: "google_drive",
  },
  {
    n: "02",
    meta: "On Pixieset",
    name: "Captured by Cecii",
    url: "https://capturedbycecii.pixieset.com/storyssignalcallersummit/#",
    album: "captured_by_cecii",
  },
  {
    n: "03",
    meta: "On Pixieset",
    name: "Visions by Swint",
    url: "https://visionsbyswint10.pixieset.com/storysignalcallersummit/",
    album: "visions_by_swint",
  },
] as const;

const photos: WallPhoto[] = [
  { src: "/images/web-group-pic.jpg", width: 2000, height: 1333, alt: "Story's Signal Caller Summit athletes, coaches, and families gathered on the field" },
  { src: "/images/web-mp5.jpg", width: 1124, height: 1688, alt: "A coach pointing downfield under a cloudy sky" },
  { src: "/images/web-tre-with-one-guy.jpg", width: 2000, height: 1333, alt: "Clifford Story, III with a Summit participant" },
  { src: "/images/web-mp4.jpg", width: 1774, height: 1368, alt: "Players in gold helmets jogging past a coach carrying a blocking pad" },
  { src: "/images/web-tre-by-himself-.jpg", width: 1333, height: 2000, alt: "Clifford Story, III, founder, holding a football on the field" },
  { src: "/images/web-mp3.jpg", width: 2000, height: 1334, alt: "An athlete and a coach side by side near the check-in tent" },
  { src: "/images/web-mp1.jpg", width: 2000, height: 1333, alt: "A coach working hands-on with a player during practice" },
  { src: "/images/web-tre-with-family.jpg", width: 2000, height: 1333, alt: "Clifford Story, III with family members at the Summit" },
  { src: "/images/web-mp2.jpg", width: 1870, height: 1114, alt: "A coach calling out to players with the stands behind him" },
  { src: "/images/web-tre-with-3-people.jpg", width: 2000, height: 1333, alt: "Clifford Story, III with two Summit coaches" },
];

export default function GalleryPage() {
  return (
    <main id="top" className="gallery">
      <section className="page-hero">
        <div className="ss-wrap">
          <h1 className="ss-display">Find yourself out there</h1>
          <p className="ss-lead">
            The full 2026 Summit is in three albums. Open an album to find
            your athlete and save the full-size photos.
          </p>
          <h2 className="sr-only">2026 photo albums</h2>
          <ul className="albums">
            {photoAlbums2026.map((album) => (
              <li key={album.n}>
                <a
                  href={album.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`album-${album.n}`}
                  onClick={() =>
                    capturePostHogEvent("gallery_album_clicked", {
                      album: album.album,
                    })
                  }
                >
                  <b>{album.name}</b>
                  <span>{album.meta}, opens in a new tab</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ss-section" aria-labelledby="field-h">
        <div className="ss-wrap">
          <h2 className="ss-display" id="field-h">
            On the field in Lanett
          </h2>
          <PhotoWall photos={photos} />
        </div>
      </section>

      <section className="page-close" aria-labelledby="g-cta-h">
        <div className="ss-wrap">
          <h2 className="ss-display" id="g-cta-h">
            Be in the next one
          </h2>
          <Link
            className="ss-btn"
            href="/#waitlist"
            data-testid="gallery-waitlist-cta"
            onClick={() => captureWaitlistCta("gallery")}
          >
            Join Next Summit Waitlist
          </Link>
        </div>
      </section>
    </main>
  );
}
