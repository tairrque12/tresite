"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { capturePostHogEvent } from "@/lib/posthog";

export type WallPhoto = { src: string; alt: string; width: number; height: number };

export function PhotoWall({ photos }: { photos: readonly WallPhoto[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const photo = open === null ? null : photos[open];

  const move = (by: number) =>
    setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length));

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open !== null && !el.open) el.showModal?.();
    document.body.style.overflow = open === null ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="wall" data-testid="field-photo-grid">
        {photos.map((item, index) => (
          <button
            key={item.src}
            type="button"
            className="wall-item"
            data-testid="gallery-photo"
            onClick={() => {
              capturePostHogEvent("gallery_photo_opened");
              setOpen(index);
            }}
          >
            <Image
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes="(max-width: 599px) 100vw, (max-width: 1099px) 50vw, 420px"
              priority={index === 0}
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
        onTouchStart={(event) => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const dx = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1);
        }}
      >
        {photo && open !== null ? (
          <>
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="100vw"
            />
            <div className="lightbox-bar">
              <button type="button" onClick={() => move(-1)}>Previous</button>
              <span aria-live="polite">{open + 1} of {photos.length}</span>
              <button type="button" onClick={() => move(1)}>Next</button>
              <button type="button" onClick={() => dialog.current?.close()}>Close</button>
            </div>
          </>
        ) : null}
      </dialog>
    </>
  );
}
