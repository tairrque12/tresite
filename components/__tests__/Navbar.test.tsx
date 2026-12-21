import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Navbar } from "../Navbar";

const mockPathname = vi.fn(() => "/");

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

describe("Navbar", () => {
  beforeEach(() => {
    mockPathname.mockReturnValue("/");
  });

  it('renders logo with alt containing Signal Caller Summit', () => {
    render(<Navbar />);
    expect(
      screen.getByRole("img", { name: /signal caller summit/i })
    ).toBeInTheDocument();
  });

  it("does not render ADMIN link or lock/admin portal entry", () => {
    render(<Navbar />);
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
    expect(screen.queryByTitle(/admin/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /admin/i })).not.toBeInTheDocument();
  });

  it("renders nav links: About, Gallery, Sponsors, Book", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: /^about$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^gallery$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^sponsors$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^book$/i })).toBeInTheDocument();
  });

  it("renders Join Waitlist CTA pointing to /#waitlist", () => {
    render(<Navbar />);
    const waitlistLinks = screen.getAllByRole("link", { name: /join waitlist/i });
    expect(waitlistLinks.length).toBeGreaterThan(0);
    expect(waitlistLinks[0]).toHaveAttribute("href", "/#waitlist");
  });

  it("keeps the header Join Waitlist CTA desktop-only (drawer covers mobile)", () => {
    const { container } = render(<Navbar />);
    const desktopCta = container.querySelector(".nav-cta-desktop");
    expect(desktopCta).toBeInTheDocument();
    expect(desktopCta).toHaveClass("hidden", "md:inline-flex");
    expect(container.querySelector(".nav-cta-mobile")).not.toBeInTheDocument();
  });

  it("keeps the brand lockup and hamburger from shrinking on mobile", () => {
    const { container } = render(<Navbar />);
    expect(container.querySelector(".brand-text")).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveClass(
      "shrink-0"
    );
  });

  it('hamburger menu icon renders (aria-label="Open menu") with aria-expanded', () => {
    render(<Navbar />);
    const hamburger = screen.getByRole("button", { name: "Open menu" });
    expect(hamburger).toBeInTheDocument();
    expect(hamburger).toHaveAttribute("aria-expanded", "false");
  });

  it("mobile menu opens with About, Gallery, Sponsors, Book and no ADMIN", async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const hamburger = screen.getByRole("button", { name: "Open menu" });
    await user.click(hamburger);

    expect(hamburger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("mobile-menu")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-about")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-gallery")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-sponsors")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-book")).toBeInTheDocument();
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
  });

  it("sets aria-current on the active sponsors route", () => {
    mockPathname.mockReturnValue("/sponsors");
    render(<Navbar />);
    const sponsorsLinks = screen.getAllByRole("link", { name: /^sponsors$/i });
    expect(
      sponsorsLinks.some((link) => link.getAttribute("aria-current") === "page")
    ).toBe(true);
  });

  it("site header uses sticky chrome class", () => {
    const { container } = render(<Navbar />);
    expect(container.querySelector(".site-header")).toBeInTheDocument();
  });

  it('logo/brand acts as a home link (href="/")', () => {
    render(<Navbar />);
    const brandLink = screen.getByRole("link", {
      name: /story's signal caller summit home/i,
    });
    expect(brandLink).toHaveAttribute("href", "/");
  });
});
