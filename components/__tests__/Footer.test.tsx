import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "../Footer";

describe("Footer", () => {
  it("renders brand mark and summit name", () => {
    render(<Footer />);
    expect(
      screen.getByRole("img", { name: /signal caller summit/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/quarterbacks & wide receivers/i)).toBeInTheDocument();
  });

  it("links to Privacy in the Explore column", () => {
    render(<Footer />);
    const privacy = screen.getByRole("link", { name: /^privacy$/i });
    expect(privacy).toHaveAttribute("href", "/privacy");
  });

  it("renders Explore, Next Summit, and Contact columns", () => {
    render(<Footer />);
    expect(screen.getByRole("heading", { name: /explore/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /next summit/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /contact/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /join waitlist/i })).toHaveAttribute(
      "href",
      "/#waitlist"
    );
    expect(
      screen.getByRole("link", { name: /cliffstoryiii@gmail.com/i })
    ).toHaveAttribute("href", "mailto:cliffstoryiii@gmail.com");
  });

  it("renders copyright and Sweet Feet Academy partner line", () => {
    render(<Footer />);
    expect(
      screen.getByText(/© 2026 Story's Signal Caller Summit/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Partnered with Sweet Feet Academy/i)
    ).toBeInTheDocument();
  });

  it("does not render ADMIN anywhere in the footer", () => {
    render(<Footer />);
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
  });
});
