import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeroSection } from "../HeroSection";

describe("HeroSection", () => {
  it("renders a visible monumental h1 for Story's Signal Caller Summit", () => {
    render(<HeroSection />);
    const heading = screen.getByRole("heading", {
      level: 1,
      name: /story.?s.*signal caller.*summit/i,
    });
    expect(heading).toBeInTheDocument();
    expect(heading).not.toHaveStyle({ opacity: "0" });
  });

  it("renders the waitlist eyebrow and primary CTA", () => {
    render(<HeroSection />);
    expect(screen.getByText(/next summit · waitlist open/i)).toBeInTheDocument();
    const cta = screen.getByRole("link", {
      name: /join next summit waitlist/i,
    });
    expect(cta).toHaveAttribute("href", "/#waitlist");
  });

  it("renders the real camp group photo with caption", () => {
    render(<HeroSection />);
    expect(
      screen.getByAltText(
        /athletes, coaches, and families gathered on the field/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/signal caller summit · lanett, al/i)
    ).toBeInTheDocument();
  });

  it("renders Sweet Feet Academy partner text", () => {
    render(<HeroSection />);
    expect(
      screen.getByText(/partnered with/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/sweet feet academy/i)).toBeInTheDocument();
  });

  it("provides an accessible persona tablist with three tabs", () => {
    render(<HeroSection />);
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: /parent/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tabpanel")).toBeInTheDocument();
    expect(
      screen.getByText(/give your athlete the edge/i)
    ).toBeInTheDocument();
  });

  it("switches persona panels on tab click without duplicate panel CTAs", async () => {
    const user = userEvent.setup();
    render(<HeroSection />);

    // Single primary waitlist CTA — no underlined panel link above it
    expect(
      screen.getAllByRole("link", { name: /join next summit waitlist/i })
    ).toHaveLength(1);
    expect(
      screen.queryByRole("link", { name: /join the next summit waitlist/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /athlete/i }));
    expect(screen.getByRole("tab", { name: /athlete/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByText(/train like you mean it/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /book a 1-on-1 consultation/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /sponsor/i }));
    expect(screen.getByRole("tab", { name: /sponsor/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(
      screen.getByText(/invest in the next generation/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /see sponsorship levels/i })
    ).not.toBeInTheDocument();
  });

  it("supports arrow-key navigation across persona tabs", async () => {
    const user = userEvent.setup();
    render(<HeroSection />);

    const parentTab = screen.getByRole("tab", { name: /parent/i });
    parentTab.focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: /athlete/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: /athlete/i })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: /parent/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });
});
