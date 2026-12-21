import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { SiteChrome } from "../SiteChrome";

const mockPathname = vi.fn(() => "/");

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

describe("SiteChrome", () => {
  beforeEach(() => {
    mockPathname.mockReturnValue("/");
  });

  it("renders navbar and footer on public routes", () => {
    render(
      <SiteChrome>
        <main>Public content</main>
      </SiteChrome>
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByText("Public content")).toBeInTheDocument();
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
  });

  it("hides navbar and footer on /admin routes", () => {
    mockPathname.mockReturnValue("/admin/dashboard");
    render(
      <SiteChrome>
        <main>Admin content</main>
      </SiteChrome>
    );

    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
    expect(screen.getByText("Admin content")).toBeInTheDocument();
  });
});
