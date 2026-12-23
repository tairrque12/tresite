"use client";

import { useEffect, useRef, useState } from "react";
import { capturePostHogEvent } from "@/lib/posthog";

const LEVELS = [
  { id: "platinum", label: "Platinum", price: 250, logo: true, spot: "shirt", where: "Your logo on the back of the official camp shirt, plus banner, signage, and marketing." },
  { id: "gold", label: "Gold", price: 150, logo: true, spot: "sign", where: "Your logo on the event signage." },
  { id: "silver", label: "Silver", price: 100, logo: false, spot: "sign", where: "Your business name on the event signage." },
  { id: "bronze", label: "Bronze", price: 50, logo: false, spot: "board", where: "Your name on the sponsor board, plus a social media shout-out." },
  { id: "friend", label: "Friend", price: 25, logo: false, spot: "board", where: "Your name on the sponsor board." },
] as const;

export function SponsorMockup() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(LEVELS[0]);
  const [name, setName] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const used = useRef(false);

  const markUsed = () => {
    if (used.current) return;
    used.current = true;
    capturePostHogEvent("sponsor_mockup_used");
  };

  useEffect(() => () => {
    if (logo) URL.revokeObjectURL(logo);
  }, [logo]);

  const text = name.trim() || "Your business";
  const mark = (x: number, y: number, w: number, h: number, fill: string) =>
    logo && level.logo ? (
      <image href={logo} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
    ) : (
      <text
        x={x + w / 2}
        y={y + h / 2}
        fill={fill}
        fontSize={Math.min(h * 0.62, (w * 2.35) / Math.max(text.length, 4))}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {text.toUpperCase()}
      </text>
    );

  return (
    <div className="mock">
      <svg
        className="mock-stage"
        viewBox="0 0 600 560"
        role="img"
        aria-label={`Mock-up of a ${level.label} sponsorship: ${level.where}`}
      >
        {level.spot === "shirt" ? (
          <>
            <path
              className="mock-shirt"
              d="M214 40c30 26 142 26 172 0l92 34 86 128-74 50-38-48v320H148V204l-38 48-74-50L122 74z"
            />
            <path className="mock-seam" d="M214 40c30 44 142 44 172 0M148 204l8-60M452 204l-8-60" />
            <image href="/images/logo-trim.png" x="245" y="92" width="110" height="115" />
            {mark(180, 236, 240, 130, "#0a0b0a")}
            <text className="mock-thanks" x="300" y="420" textAnchor="middle">
              THANK YOU TO OUR SPONSORS
            </text>
          </>
        ) : level.spot === "sign" ? (
          <>
            <path className="mock-post" d="M110 90V540M490 90V540" />
            <rect className="mock-sign" x="50" y="70" width="500" height="320" />
            <image href="/images/logo-trim.png" x="80" y="110" width="120" height="125" />
            <text className="mock-head" x="222" y="190">EVENT SPONSORS</text>
            <rect x="80" y="258" width="440" height="106" fill="#fff" />
            {mark(100, 266, 400, 90, "#0a0b0a")}
          </>
        ) : (
          <>
            <rect className="mock-board" x="90" y="30" width="420" height="500" />
            <image href="/images/logo-trim.png" x="245" y="56" width="110" height="115" />
            <text className="mock-head dark" x="300" y="226" textAnchor="middle">SPONSOR BOARD</text>
            {mark(130, 248, 340, 70, "#0a6b3b")}
            <path className="mock-lines" d="M150 356H450M170 396H430M150 436H450M180 476H420" />
          </>
        )}
      </svg>

      <div className="mock-controls">
        <h2 className="ss-display" id="mock-h">See your name on it</h2>
        <div className="ss-pills" role="radiogroup" aria-label="Preview level">
          {LEVELS.map((item) => (
            <label key={item.id} className="ss-pill">
              <input
                type="radio"
                name="mock-level"
                checked={level.id === item.id}
                onChange={() => {
                  markUsed();
                  setLevel(item);
                }}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
        <div className="ss-field">
          <label htmlFor="mock-name">Your business on the {level.spot}</label>
          <input
            id="mock-name"
            maxLength={28}
            autoComplete="off"
            value={name}
            onChange={(event) => {
              markUsed();
              setName(event.target.value);
            }}
          />
        </div>
        {level.logo ? (
          <label className="mock-file">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  markUsed();
                  setLogo(URL.createObjectURL(file));
                }
              }}
            />
            <span>{logo ? "Try a different logo" : "Try it with your logo"}</span>
          </label>
        ) : null}
        <p>{level.where}</p>
        <a
          className="ss-btn ss-btn-dark"
          href={`/sponsors/checkout?tier=${level.id}`}
          onClick={() =>
            capturePostHogEvent("sponsor_tier_clicked", {
              tier: level.id,
              source: "mockup",
            })
          }
        >
          Sponsor for ${level.price}
        </a>
        <p className="ss-form-note">
          A mock-up, not final artwork. Your logo stays on your device until you sponsor.
        </p>
      </div>
    </div>
  );
}
