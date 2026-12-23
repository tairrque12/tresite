"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";
import { capturePostHogEvent, captureWaitlistCta } from "@/lib/posthog";

type Persona = "parent" | "athlete" | "sponsor";

const PERSONAS: {
  id: Persona;
  label: string;
  title: string;
  body: string;
}[] = [
  {
    id: "parent",
    label: "Parent",
    title: "Give your athlete the edge",
    body: "One day of real quarterback and receiver coaching from Clifford Story, III, a Tuskegee University athlete and 4x Lanett High record holder. It’s built on faith and discipline, with a mentor they can still reach out to long after camp.",
  },
  {
    id: "athlete",
    label: "Athlete",
    title: "Train like you mean it",
    body: "Footwork, throwing mechanics, route running. You’ll work with someone who has been where you want to go, and you’ll leave with things to fix before your next practice.",
  },
  {
    id: "sponsor",
    label: "Sponsor",
    title: "Invest in the next generation",
    body: "Levels start at $25. Your name goes in front of the families and athletes of Lanett, and the money directly funds youth development here.",
  },
];

export function HeroSection() {
  const [active, setActive] = useState<Persona>("parent");
  const labelId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activePersona = PERSONAS.find((p) => p.id === active) ?? PERSONAS[0];

  const selectAudience = useCallback((persona: Persona) => {
    setActive(persona);
    // Zero-PII audience switcher signal.
    capturePostHogEvent("audience_tab_selected", { audience: persona });
  }, []);

  const onTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const last = PERSONAS.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectAudience(PERSONAS[target].id);
    tabRefs.current[target]?.focus();
  };

  return (
    <section className="hero" aria-labelledby="home-hero-heading">
      <div className="hero-stage">
        <h1 id="home-hero-heading" aria-label="Story's Signal Caller Summit">
          <span>Story’s</span> <span>Signal</span> <span>Caller</span>{" "}
          <span>Summit</span>
        </h1>
        <div className="hero-turf" aria-hidden="true" />
        <div className="hero-crew">
          <Image
            src="/images/cut-campers.webp"
            alt="Story's Signal Caller Summit athletes, coaches, and families gathered on the field"
            width={2020}
            height={1013}
            priority
            quality={82}
            sizes="(max-width: 899px) 150vw, 1100px"
          />
        </div>
      </div>

      <div className="hero-band">
        <div className="ss-wrap hero-band-grid">
          <div>
            <p className="hero-lead">
              A one-day camp for quarterbacks and wide receivers in Lanett,
              Alabama.
            </p>
            <Link
              className="ss-btn"
              href="/#waitlist"
              onClick={() => captureWaitlistCta("hero")}
            >
              Join Next Summit Waitlist
            </Link>
            <p className="hero-partner">Partnered with Sweet Feet Academy</p>
          </div>

          <div>
            <p className="sr-only" id={labelId}>
              Tell us who you are
            </p>
            <div className="hero-tabs" role="tablist" aria-labelledby={labelId}>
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
                    aria-controls="persona-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectAudience(persona.id)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                  >
                    {persona.label}
                  </button>
                );
              })}
            </div>
            <div
              className="hero-panel"
              id="persona-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activePersona.id}`}
            >
              <h2>{activePersona.title}</h2>
              <p>{activePersona.body}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
