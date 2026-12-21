import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConsultBand } from "../ConsultBand";

describe("ConsultBand", () => {
  it("renders the consultation band with /book CTA", () => {
    render(<ConsultBand />);
    expect(
      screen.getByRole("heading", { name: /book a 1-on-1.*consultation/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /book a consultation/i })
    ).toHaveAttribute("href", "/book");
  });

  it("renders the four focus items including Formats", () => {
    render(<ConsultBand />);
    expect(screen.getByText(/qb development/i)).toBeInTheDocument();
    expect(screen.getByText(/^wr training$/i)).toBeInTheDocument();
    expect(screen.getByText(/leadership & life/i)).toBeInTheDocument();
    expect(screen.getByText(/^formats$/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /in-person in the lanett, al area · virtual zoom film review · travel to your location/i
      )
    ).toBeInTheDocument();
  });
});
