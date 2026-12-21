import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AboutSection } from "../AboutSection";

describe("AboutSection", () => {
  it("renders the founder spotlight section", () => {
    render(<AboutSection />);
    expect(document.getElementById("founder")).toBeInTheDocument();
    expect(screen.getByText(/founder · clifford story, iii/i)).toBeInTheDocument();
  });

  it('renders primary photo with alt containing Clifford Story, III', () => {
    render(<AboutSection />);
    expect(
      screen.getByRole("img", { name: /clifford story, iii on the field/i })
    ).toBeInTheDocument();
  });

  it("renders the pull quote with attribution", () => {
    render(<AboutSection />);
    const quote = screen.getByTestId("quote");
    expect(quote).toHaveTextContent(/i take pride in being someone/i);
    expect(screen.getByText(/clifford story, iii, founder/i)).toBeInTheDocument();
  });

  it("renders credentials in the bio", () => {
    render(<AboutSection />);
    expect(screen.getByText(/tuskegee university/i)).toBeInTheDocument();
    expect(screen.getByText(/project engineer/i)).toBeInTheDocument();
  });

  it('renders exactly 4 stat elements (data-testid="stat-card")', () => {
    render(<AboutSection />);
    const statCards = screen.getAllByTestId("stat-card");
    expect(statCards).toHaveLength(4);
    expect(screen.getByText("4x")).toBeInTheDocument();
    expect(screen.getByText("D1")).toBeInTheDocument();
    expect(screen.getByText("QB + WR")).toBeInTheDocument();
    expect(screen.getByText("Life")).toBeInTheDocument();
  });
});
