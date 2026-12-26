import { describe, it, expect } from "vitest";
import robots from "../robots";

const AI_AND_SEARCH_BOTS = [
  "*",
  "Googlebot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
];

describe("robots", () => {
  it("allows / and disallows /admin and /api for standard and AI crawlers", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

    expect(rules).toHaveLength(AI_AND_SEARCH_BOTS.length);

    for (const userAgent of AI_AND_SEARCH_BOTS) {
      const rule = rules.find((entry) => entry?.userAgent === userAgent);
      expect(rule?.allow).toBe("/");
      expect(rule?.disallow).toEqual(
        expect.arrayContaining(["/admin", "/admin/", "/api", "/api/"])
      );
    }
  });

  it("points sitemap to https://www.storyssummit.net/sitemap.xml", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://www.storyssummit.net/sitemap.xml");
    expect(result.host).toBe("https://www.storyssummit.net");
  });
});
