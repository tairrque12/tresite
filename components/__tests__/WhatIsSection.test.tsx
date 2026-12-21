import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { WhatIsSection } from "../WhatIsSection";

describe("WhatIsSection", () => {
  it('section renders with id="about"', () => {
    render(<WhatIsSection />);
    expect(document.getElementById("about")).toBeInTheDocument();
  });

  it('renders "More than just drills" heading', () => {
    render(<WhatIsSection />);
    expect(
      screen.getByRole("heading", { name: /more than.*just drills/i })
    ).toBeInTheDocument();
  });

  it("renders all four pillar cards", () => {
    render(<WhatIsSection />);
    expect(screen.getByText("QB Training")).toBeInTheDocument();
    expect(screen.getByText("WR Training")).toBeInTheDocument();
    expect(screen.getByText("Leadership")).toBeInTheDocument();
    expect(screen.getByText("Character")).toBeInTheDocument();
    expect(screen.getAllByTestId("track-card")).toHaveLength(4);
  });

  it("renders numbered Bebas numerals 01–04", () => {
    render(<WhatIsSection />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
    expect(screen.getByText("04")).toBeInTheDocument();
  });

  it("renders intro paragraph about the summit", () => {
    render(<WhatIsSection />);
    expect(screen.getByText(/one-day intensive/i)).toBeInTheDocument();
  });

  it("renders description text for each pillar", () => {
    render(<WhatIsSection />);
    expect(screen.getByText(/footwork, throwing mechanics/i)).toBeInTheDocument();
    expect(screen.getByText(/route running, catching/i)).toBeInTheDocument();
    expect(screen.getByText(/decision-making, communication/i)).toBeInTheDocument();
    expect(screen.getByText(/faith, discipline, accountability/i)).toBeInTheDocument();
  });
});
