import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { metadata as homeMetadata } from "../page";
import { metadata as privacyMetadata } from "../privacy/page";
import { metadata as galleryMetadata } from "../gallery/layout";
import { metadata as bookMetadata } from "../book/layout";
import { metadata as sponsorsMetadata } from "../sponsors/layout";
import { metadata as checkoutMetadata } from "../sponsors/checkout/layout";
import { metadata as successMetadata } from "../sponsors/success/layout";
import { metadata as adminMetadata } from "../admin/layout";
import { metadata as registerMetadata } from "../register/page";
import { metadata as waitlistMetadata } from "../waitlist/page";

const rootLayoutSource = readFileSync(
  path.join(__dirname, "../layout.tsx"),
  "utf8"
);

describe("canonical and robots metadata", () => {
  it("does not set a sitewide canonical on the root layout", () => {
    expect(rootLayoutSource).not.toMatch(/canonical:\s*["']\/["']/);
  });

  it("gives every indexable page its own canonical URL", () => {
    expect(homeMetadata.alternates?.canonical).toBe("/");
    expect(privacyMetadata.alternates?.canonical).toBe("/privacy");
    expect(galleryMetadata.alternates?.canonical).toBe("/gallery");
    expect(bookMetadata.alternates?.canonical).toBe("/book");
    expect(sponsorsMetadata.alternates?.canonical).toBe("/sponsors");
  });

  it("keeps payment pages from inheriting the sponsors canonical", () => {
    expect(checkoutMetadata.alternates?.canonical).toBe("/sponsors/checkout");
    expect(successMetadata.alternates?.canonical).toBe("/sponsors/success");
    expect(checkoutMetadata.robots).toEqual({ index: false, follow: false });
    expect(successMetadata.robots).toEqual({ index: false, follow: false });
  });

  it("marks private and redirect routes noindex", () => {
    expect(adminMetadata.robots).toEqual({ index: false, follow: false });
    expect(registerMetadata.robots).toEqual({ index: false, follow: false });
    expect(waitlistMetadata.robots).toEqual({ index: false, follow: false });
  });
});
