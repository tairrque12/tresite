import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConsultBand } from "../ConsultBand";

describe("ConsultBand", () => {
  it("renders the consultation band with /book CTA", () => {
    render(<ConsultBand />);
    expect(
      screen.getByRole("heading", { name: /don.t wait for camp/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /book a 1-on-1/i })
    ).toHaveAttribute("href", "/book");
  });

  it("lists the three ways to train", () => {
    render(<ConsultBand />);
    expect(screen.getByText("In person")).toBeInTheDocument();
    expect(screen.getByText("On Zoom")).toBeInTheDocument();
    expect(screen.getByText("At your place")).toBeInTheDocument();
    expect(screen.getByText(/within 24 hours/i)).toBeInTheDocument();
  });
});
