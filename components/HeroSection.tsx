"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";

type Persona = "parent" | "athlete" | "sponsor";

const PERSONAS: {
  id: Persona;
  label: string;
  title: string;
  body: string;
  linkHref: string;
  linkLabel: string;
}[] = [
  {
    id: "parent",
    label: "Parent",
    title: "Give your athlete the edge",
    body: "D1-level coaching, character development, and mentorship from Clifford Story III — Tuskegee University athlete and 4x Lanett HS record holder. More than drills: faith, discipline, and life skills.",
    linkHref: "/#waitlist",
    linkLabel: "Join the Next Summit waitlist",
  },
  {
    id: "athlete",
    label: "Athlete",
    title: "Train like you mean it",
    body: "Footwork, throwing mechanics, route running — coached by someone who's been where you want to go. Walk away sharper, stronger, and ready for the next level.",
    linkHref: "/book",
    linkLabel: "Book a 1-on-1 consultation",
  },
  {
    id: "sponsor",
    label: "Sponsor",
    title: "Invest in the next generation",
    body: "Partner with a camp that's shaping young athletes across the Southeast. Get visibility with families who value excellence, faith, and community.",
    linkHref: "/sponsors",
    linkLabel: "See sponsorship levels",
  },
];

export function HeroSection() {
  const [active, setActive] = useState<Persona>("parent");
  const labelId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activePersona = PERSONAS.find((p) => p.id === active) ?? PERSONAS[0];

  const focusTab = useCallback((index: number) => {
    const next = PERSONAS[index];
    if (!next) return;
    setActive(next.id);
    tabRefs.current[index]?.focus();
  }, []);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusTab((index + 1) % PERSONAS.length);
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusTab((index - 1 + PERSONAS.length) % PERSONAS.length);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      focusTab(PERSONAS.length - 1);
    }
  };

  return (
    <section className="home-hero" aria-labelledby="home-hero-heading">
      <div className="ss-wrap home-hero-grid">
        <div className="home-hero-left">
          <div className="home-hero-copy">
            <p className="ss-eyebrow">Next Summit · Waitlist open</p>
            <h1
              id="home-hero-heading"
              className="ss-display"
              aria-label="Story's Signal Caller Summit"
            >
              <span>Story&apos;s</span>
              <span>Signal Caller</span>
              <span className="em">Summit</span>
            </h1>
            <p className="home-hero-sub">
              A one-day intensive camp for quarterbacks and wide receivers in
              Lanett, AL. Elite football training, leadership, and character —
              built from the inside out.
            </p>
          </div>

          <div className="home-hero-convert">
            <div className="home-persona">
              <p className="home-persona-label" id={labelId}>
                Tell us who you are
              </p>
              <div
                className="home-tabs"
                role="tablist"
                aria-labelledby={labelId}
              >
                {PERSONAS.map((persona, index) => {
                  const selected = persona.id === active;
                  return (
                    <button
                      key={persona.id}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${persona.id}`}
                      aria-selected={selected}
                      aria-controls={`panel-${persona.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActive(persona.id)}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                    >
                      {persona.label}
                    </button>
                  );
                })}
              </div>

              <div
                className="home-persona-panel"
                id={`panel-${activePersona.id}`}
                role="tabpanel"
                aria-labelledby={`tab-${activePersona.id}`}
              >
                <h2>{activePersona.title}</h2>
                <p>{activePersona.body}</p>
                <Link className="home-persona-link" href={activePersona.linkHref}>
                  {activePersona.linkLabel}
                </Link>
              </div>
            </div>

            <div className="home-hero-actions">
              <Link className="ss-btn ss-btn-primary" href="/#waitlist">
                Join Next Summit Waitlist
              </Link>
            </div>
            <p className="home-partner-line">
              Partnered with <b>Sweet Feet Academy</b>
            </p>
          </div>
        </div>

        <figure className="home-hero-photo ss-photo-frame">
          <Image
            src="/images/web-group-pic.jpg"
            alt="Story's Signal Caller Summit athletes, coaches, and families gathered on the field"
            width={1200}
            height={800}
            priority
            quality={80}
            sizes="(max-width: 900px) 100vw, 50vw"
            className="ss-photo-img"
          />
          <figcaption className="ss-photo-tag">
            Signal Caller Summit · Lanett, AL
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
