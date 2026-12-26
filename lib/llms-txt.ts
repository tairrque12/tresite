import { SITE_URL } from "@/lib/structured-data";

/**
 * Plain-text summary for AI crawlers (llms.txt).
 * Only includes facts and routes present in the public site repo.
 */
export function buildLlmsTxt(): string {
  return `# Story's Signal Caller Summit

> A one-day camp for quarterbacks and wide receivers in Lanett, Alabama.

## What it is

Story's Signal Caller Summit is a one-day intensive for quarterbacks and wide receivers. Training covers QB and WR skills, leadership, and character (faith, discipline, accountability). Founded by Clifford Story, III (Tuskegee University athlete, 4x Lanett High record holder). Partnered with Sweet Feet Academy.

The 2026 Summit is complete. The next date, place, and price are not set yet; the public waitlist hears first when registration opens.

## Most recent Summit (verified 2026 details)

- Date: July 18, 2026
- Venue: Story Field at Morgan Washburn Stadium, Lanett
- Who: Quarterbacks and wide receivers, 6th to 12th grade
- Participant cost: $25 (2026)

## Who it's for

- Parents and athletes interested in quarterback and wide receiver development
- Sponsors supporting youth football development in the Lanett, Alabama area (partnership levels from $25 Friend to $250 Platinum on the sponsors page)

## Public pages

- Home: ${SITE_URL}/
- Join waitlist (next Summit): ${SITE_URL}/#waitlist
- Photo gallery & 2026 albums: ${SITE_URL}/gallery
- Sponsor partnerships: ${SITE_URL}/sponsors
- Book a 1-on-1 consultation: ${SITE_URL}/book
- Privacy policy: ${SITE_URL}/privacy

## Contact

- Email: cliffstoryiii@gmail.com
- Location: Lanett, AL

## Optional

- Sitemap: ${SITE_URL}/sitemap.xml
`;
}