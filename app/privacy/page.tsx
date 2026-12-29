import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Story's Signal Caller Summit uses aggregate analytics on public pages, and how youth and payment data stay protected.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-obsidian text-bone">
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-12 md:px-8 md:pb-28 md:pt-16">
        <p className="mb-3 font-display text-[12px] tracking-[0.22em] text-emerald">
          PRIVACY
        </p>
        <h1 className="font-display text-4xl tracking-wide text-white md:text-5xl">
          How we use analytics
        </h1>
        <p className="mt-5 text-[15px] leading-relaxed text-gray-400 md:text-base">
          Story&apos;s Signal Caller Summit uses PostHog on public marketing
          pages to understand aggregate site usage—page views, clicks, heatmaps,
          and session replays—so we can improve the experience. This page
          explains what that means in plain English.
        </p>

        <section className="mt-12 space-y-4 border-t border-[#1e6b3a]/40 pt-10">
          <h2 className="font-display text-2xl tracking-wide text-white">
            What we collect on public pages
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-400 md:text-base">
            On pages like the home page, gallery, sponsors overview, and this
            privacy page, PostHog may record anonymous usage data: which pages
            you open, what you click, scroll and mouse movement for heatmaps,
            and session replays of the public site. Events are tagged with the
            app name{" "}
            <span className="text-white">storysummit</span> so they stay
            separate in our analytics project.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl tracking-wide text-white">
            Form inputs stay masked
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-400 md:text-base">
            Form inputs stay masked in session replays, and public page text is
            recorded. We do not send personal details such as name, email,
            phone, date of birth, address, or message text as analytics
            properties.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl tracking-wide text-white">
            Youth registration, booking, and payments
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-400 md:text-base">
            Session replay is disabled on registration, booking, and sponsor
            checkout/success pages to protect youth privacy (grades 6–12
            registration details, parent information, waivers) and payment
            flows. URL query strings and hash fragments are stripped from
            analytics URLs so values like Stripe{" "}
            <span className="text-white">payment_intent</span> and waitlist
            parameters are never stored.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl tracking-wide text-white">
            Admin is completely excluded
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-400 md:text-base">
            Analytics, heatmaps, and session replays are turned off for{" "}
            <span className="text-white">/admin</span> and any path under it, as
            well as API routes. Those areas are never captured.
          </p>
        </section>

        <p className="mt-14 text-[15px] leading-relaxed text-gray-500">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-display text-[12px] tracking-[0.2em] text-gray-400 transition-colors hover:text-white"
          >
            ← Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}
