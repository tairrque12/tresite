import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SponsorPreview } from "../SponsorPreview";

describe("SponsorPreview", () => {
  it("renders the sponsor preview with /sponsors CTA", () => {
    render(<SponsorPreview />);
    expect(document.getElementById("sponsors")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /put your name behind these kids/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /see sponsorship levels/i })
    ).toHaveAttribute("href", "/sponsors");
  });

  it("renders all five tiers plus Sweet Feet Academy partner tile", () => {
    render(<SponsorPreview />);
    expect(screen.getByText("$250")).toBeInTheDocument();
    expect(screen.getByText("Platinum")).toBeInTheDocument();
    expect(screen.getByText("$150")).toBeInTheDocument();
    expect(screen.getByText("$100")).toBeInTheDocument();
    expect(screen.getByText("$50")).toBeInTheDocument();
    expect(screen.getByText("$25")).toBeInTheDocument();
    expect(screen.getByText(/sweet feet academy/i)).toBeInTheDocument();
  });
});
