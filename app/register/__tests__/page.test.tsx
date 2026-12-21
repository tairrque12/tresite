import { describe, it, expect, vi, beforeEach } from "vitest";
import { redirect } from "next/navigation";
import RegisterPage from "../page";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

describe("RegisterPage redirect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to "/#waitlist"', () => {
    RegisterPage();
    expect(redirect).toHaveBeenCalledWith("/#waitlist");
  });
});
