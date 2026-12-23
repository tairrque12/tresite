import { describe, expect, it } from "vitest";
import {
  ROUTES,
  breakTime,
  idealRelease,
  judge,
  receiverAt,
} from "../timing-drill";

describe("timing drill", () => {
  it("rewards releasing before the break on every route", () => {
    for (const route of ROUTES) {
      expect(idealRelease(route)).toBeGreaterThan(0.4);
      expect(idealRelease(route)).toBeLessThan(breakTime(route));
      expect(judge(route, idealRelease(route))).toBe("dime");
    }
  });

  it("calls early, late, and held throws", () => {
    const route = ROUTES[1];
    const ideal = idealRelease(route);
    expect(judge(route, ideal - 0.5)).toBe("early");
    expect(judge(route, ideal + 0.25)).toBe("caught");
    expect(judge(route, ideal + 0.5)).toBe("late");
    expect(judge(route, null)).toBe("sack");
  });

  it("moves the receiver through his break and sits him down on a curl", () => {
    const curl = ROUTES[0];
    expect(receiverAt(curl, 0)).toEqual([0, 15]);
    expect(receiverAt(curl, breakTime(curl))).toEqual([12, 15]);
    expect(receiverAt(curl, 10)).toEqual([9.5, 12.5]);
  });
});
