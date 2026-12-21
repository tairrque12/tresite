import { describe, it, expect } from "vitest";
import sitemap from "../sitemap";

describe("sitemap", () => {
  it("returns public routes on https://www.storyssummit.net", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toEqual([
      "https://www.storyssummit.net",
      "https://www.storyssummit.net/sponsors",
      "https://www.storyssummit.net/gallery",
      "https://www.storyssummit.net/book",
      "https://www.storyssummit.net/privacy",
    ]);
  });

  it("excludes /admin and /api routes", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url).join(" ");

    expect(urls).not.toMatch(/\/admin/);
    expect(urls).not.toMatch(/\/api/);
  });
});
