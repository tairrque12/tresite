export const SITE_URL = "https://www.storyssummit.net";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SUMMIT_2026_ID = `${SITE_URL}/#summit-2026`;

/** Verified facts from site copy (LastSummitSection, Footer, layout metadata). */
export function buildStructuredDataGraph(): Record<string, unknown> {
  const organization = {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Story's Signal Caller Summit",
    url: SITE_URL,
    email: "cliffstoryiii@gmail.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lanett",
      addressRegion: "AL",
      addressCountry: "US",
    },
    founder: {
      "@type": "Person",
      name: "Clifford Story, III",
      jobTitle: "Founder",
    },
  };

  const website = {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "Story's Signal Caller Summit",
    description:
      "A one-day camp for quarterbacks and wide receivers in Lanett, Alabama. The waitlist for the next Summit is open.",
    publisher: {
      "@id": ORGANIZATION_ID,
    },
    inLanguage: "en-US",
  };

  const sportsEvent = {
    "@type": "SportsEvent",
    "@id": SUMMIT_2026_ID,
    name: "Story's Signal Caller Summit",
    description:
      "A one-day intensive for quarterbacks and wide receivers. QBs and WRs, 6th to 12th grade.",
    startDate: "2026-07-18",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: "Story Field at Morgan Washburn Stadium, Lanett",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lanett",
        addressRegion: "AL",
        addressCountry: "US",
      },
    },
    organizer: {
      "@id": ORGANIZATION_ID,
    },
    offers: {
      "@type": "Offer",
      price: "25",
      priceCurrency: "USD",
      url: `${SITE_URL}/#waitlist`,
      description: "Participant registration fee for the 2026 Summit",
    },
    typicalAgeRange: "6th to 12th grade",
    sport: "American Football",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [organization, website, sportsEvent],
  };
}