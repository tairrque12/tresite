"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { capturePostHogEvent } from "@/lib/posthog";

const W = 1080;
const H = 1350;

type Card = { name: string; number: string; position: "QB" | "WR" };

function fit(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, font: string) {
  ctx.font = `700 ${size}px ${font}`;
  const width = ctx.measureText(text).width;
  if (width > max) ctx.font = `700 ${(size * max) / width}px ${font}`;
}

function paint(canvas: HTMLCanvasElement, card: Card, shield: HTMLImageElement | null) {
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return;
  const font = getComputedStyle(canvas).fontFamily;
  const name = card.name.trim().toUpperCase() || "YOUR NAME";
  const number = card.number || "12";

  ctx.fillStyle = "#0d9153";
  ctx.fillRect(0, 0, W, H);
  // Shirt-stripe swoosh, borrowed from the bottom of the shield.
  ctx.fillStyle = "#0a0b0a";
  ctx.beginPath();
  ctx.moveTo(0, 1010);
  ctx.quadraticCurveTo(560, 1090, W, 900);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 1010);
  ctx.quadraticCurveTo(560, 1090, W, 900);
  ctx.stroke();

  // Name bar, same construction as the logo's.
  ctx.fillStyle = "#0a0b0a";
  ctx.fillRect(60, 84, W - 120, 176);
  ctx.fillStyle = "#fff";
  ctx.fillRect(74, 98, W - 148, 148);
  ctx.fillStyle = "#0a0b0a";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  fit(ctx, name, W - 220, 170, font);
  const m = ctx.measureText(name);
  ctx.fillText(name, W / 2, 172 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);

  ctx.font = `700 980px ${font}`;
  ctx.lineJoin = "miter";
  ctx.miterLimit = 3;
  ctx.lineWidth = 40;
  ctx.strokeStyle = "#0a0b0a";
  ctx.strokeText(number, W / 2, 945);
  ctx.fillStyle = "#fff";
  ctx.fillText(number, W / 2, 945);

  if (shield) ctx.drawImage(shield, 60, 1064, 230, 240);
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  ctx.font = `700 96px ${font}`;
  ctx.fillText(card.position === "QB" ? "QUARTERBACK" : "WIDE RECEIVER", 330, 1200);
  ctx.font = `600 50px ${font}`;
  ctx.fillText("NEXT SUMMIT, LANETT ALABAMA", 330, 1262);
}

export function CampCard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shield = useRef<HTMLImageElement | null>(null);
  const started = useRef(false);
  const [card, setCard] = useState<Card>({ name: "", number: "", position: "QB" });
  const [note, setNote] = useState("");

  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    capturePostHogEvent("camp_card_started");
  };

  const repaint = useCallback(() => {
    if (canvasRef.current) paint(canvasRef.current, card, shield.current);
  }, [card]);

  useEffect(() => {
    repaint();
    let live = true;
    document.fonts?.ready.then(() => live && repaint());
    if (!shield.current) {
      const image = new Image();
      image.onload = () => {
        shield.current = image;
        if (live) repaint();
      };
      image.src = "/images/logo-trim.png";
    }
    return () => {
      live = false;
    };
  }, [repaint]);

  const save = () => {
    canvasRef.current?.toBlob(async (blob) => {
      if (!blob) return setNote("That didn’t save. Take a screenshot instead.");
      capturePostHogEvent("camp_card_saved", { position: card.position });
      const file = new File([blob], "signal-caller-summit-card.png", { type: "image/png" });
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote("Saved. Post it and tag your receiver.");
    }, "image/png");
  };

  return (
    <div className="card-maker">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        role="img"
        aria-label={`Camp card: ${card.name.trim() || "your name"}, number ${card.number || "12"}, ${card.position === "QB" ? "quarterback" : "wide receiver"}`}
      />
      <div className="card-controls">
        <h3>Make your camp card</h3>
        <div className="card-fields">
          <div className="ss-field">
            <label htmlFor="cc-name">Last name</label>
            <input
              id="cc-name"
              autoComplete="off"
              maxLength={16}
              value={card.name}
              onChange={(event) => {
                markStarted();
                setCard({ ...card, name: event.target.value });
              }}
            />
          </div>
          <div className="ss-field">
            <label htmlFor="cc-number">Number</label>
            <input
              id="cc-number"
              autoComplete="off"
              inputMode="numeric"
              maxLength={2}
              value={card.number}
              onChange={(event) => {
                markStarted();
                setCard({ ...card, number: event.target.value.replace(/\D/g, "") });
              }}
            />
          </div>
        </div>
        <div className="ss-pills" role="radiogroup" aria-label="Position">
          {(["QB", "WR"] as const).map((position) => (
            <label key={position} className="ss-pill">
              <input
                type="radio"
                name="cc-position"
                checked={card.position === position}
                onChange={() => {
                  markStarted();
                  setCard({ ...card, position });
                }}
              />
              <span>{position === "QB" ? "Quarterback" : "Receiver"}</span>
            </label>
          ))}
        </div>
        <button type="button" className="ss-btn" onClick={save}>
          Save my card
        </button>
        <p className="ss-form-note" role="status">
          {note || "The card is made on your device. We never see it."}
        </p>
      </div>
    </div>
  );
}
