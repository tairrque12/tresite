import { describe, it, expect, vi, beforeEach } from "vitest";
import { redirect } from "next/navigation";
import WaitlistPage from "../page";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

describe("WaitlistPage redirect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to "/#waitlist"', () => {
    WaitlistPage();
    expect(redirect).toHaveBeenCalledWith("/#waitlist");
  });
});
