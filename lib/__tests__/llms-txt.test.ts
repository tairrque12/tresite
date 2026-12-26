import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "../llms-txt";
import { SITE_URL } from "../structured-data";

describe("buildLlmsTxt", () => {
  it("summarizes verified Summit facts and public routes only", () => {
    const text = buildLlmsTxt();

    expect(text).toContain("Story's Signal Caller Summit");
    expect(text).toContain("July 18, 2026");
    expect(text).toContain("Story Field at Morgan Washburn Stadium");
    expect(text).toContain("6th to 12th grade");
    expect(text).toContain(`${SITE_URL}/#waitlist`);
    expect(text).toContain(`${SITE_URL}/sponsors`);
    expect(text).toContain(`${SITE_URL}/gallery`);
    expect(text).toContain("cliffstoryiii@gmail.com");

    expect(text).not.toMatch(/\/admin/i);
    expect(text).not.toMatch(/\/api\//i);
  });
});