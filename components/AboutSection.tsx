"use client";

import Link from "next/link";
import Image from "next/image";

const credentials = [
  "Tuskegee University",
  "Construction Science & Management",
  "Project Engineer · Atlanta, GA",
  "Lanett HS Records Holder",
];

const stats = [
  { value: "4x", label: "LANETT HS RECORDS" },
  { value: "D1", label: "LEVEL OF TRAINING" },
  { value: "QB + WR", label: "POSITIONS COACHED" },
  { value: "LIFE", label: "MENTOR RELATIONSHIP" },
];

const bioText = `Story's Signal Caller Summit is a space where young athletes can connect with experienced individuals who have played collegiately or professionally — and receive high-level training, develop leadership skills, and learn to read the field of life with wisdom, faith, and boldness. We don't only focus on football. We focus on faith, how we carry ourselves on and off the field, and morale improvement. I do it because people did it for me. I wouldn't be where I am without my mentors pushing me to be better in all aspects.`;

const quoteText = `I take pride in being someone these kids can reach out to — not only as an example, but as a resource they can have for the rest of their lives.`;

export function AboutSection() {
  return (
    <section id="about" className="bg-obsidian">
      <div className="relative w-full h-[400px]">
        <Image
          src="/images/tre by himself .jpeg"
          alt="Clifford Story, III on the field"
          fill
          sizes="100vw"
          className="object-cover object-top md:object-contain md:bg-black"
          priority={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
      </div>

      <div className="px-4 md:px-16 py-16 md:py-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-[40%_60%] gap-12 md:gap-16">
          <div className="overflow-visible pr-2">
            <span
              className="block font-display text-emerald leading-none"
              style={{ fontSize: "clamp(60px, 12vw, 180px)" }}
            >
              CLIFFORD
            </span>
            <span
              className="block font-display text-stroke leading-none"
              style={{ fontSize: "clamp(60px, 12vw, 180px)" }}
            >
              STORY, III
            </span>

            <div className="w-full h-px bg-emerald my-8" />

            <div className="space-y-3">
              {credentials.map((cred) => (
                <div key={cred} className="border-l-2 border-emerald pl-3 py-1">
                  <span className="font-body text-gray-400 text-xs">{cred}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2
              className="font-display text-white leading-none mb-8"
              style={{ fontSize: "clamp(40px, 6vw, 72px)" }}
            >
              FOUNDER
            </h2>

            <p className="font-body text-gray-300 text-base leading-relaxed mb-10">
              {bioText}
            </p>

            <div data-testid="quote" className="mb-10">
              <span className="font-display text-8xl text-emerald leading-none block -mb-6">
                &ldquo;
              </span>
              <p className="font-body italic text-gray-400 text-base leading-relaxed">
                {quoteText}
              </p>
              <cite className="font-body text-xs text-gray-600 mt-2 not-italic block">
                — Clifford Story, III, Founder
              </cite>
            </div>

            <div className="grid grid-cols-2 md:flex md:divide-x md:divide-white/20 mb-10">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  data-testid="stat-card"
                  className={`text-center py-4 md:py-0 md:px-6 md:first:pl-0 ${
                    index < 2 ? "border-b border-[#1e6b3a]/30 md:border-b-0" : ""
                  } ${index % 2 === 0 ? "border-r border-[#1e6b3a]/30 md:border-r-0" : ""}`}
                >
                  <span className="font-display text-4xl text-white block">
                    {stat.value}
                  </span>
                  <span className="font-body text-xs text-gray-500 uppercase tracking-widest">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/book"
              className="inline-block font-display text-[#2d8a4e] tracking-widest hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              BOOK A CONSULTATION →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
