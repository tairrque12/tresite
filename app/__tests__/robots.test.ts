import { describe, it, expect } from "vitest";
import robots from "../robots";

describe("robots", () => {
  it("allows / and disallows /admin and /api", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;

    expect(rules?.allow).toBe("/");
    expect(rules?.disallow).toEqual(
      expect.arrayContaining(["/admin", "/api"])
    );
  });

  it("points sitemap to https://www.storyssummit.net/sitemap.xml", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://www.storyssummit.net/sitemap.xml");
    expect(result.host).toBe("https://www.storyssummit.net");
  });
});
