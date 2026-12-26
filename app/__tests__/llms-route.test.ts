import { describe, expect, it } from "vitest";
import { GET } from "../llms.txt/route";

describe("llms.txt route", () => {
  it("returns text/plain with llms.txt body", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/plain");

    const body = await response.text();
    expect(body).toContain("# Story's Signal Caller Summit");
    expect(body).toContain("https://www.storyssummit.net/sitemap.xml");
  });
});