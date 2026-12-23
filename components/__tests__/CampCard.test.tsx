import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CampCard } from "../CampCard";

describe("CampCard", () => {
  it("describes the card as the athlete fills it in, digits only", async () => {
    const user = userEvent.setup();
    render(<CampCard />);
    await user.type(screen.getByLabelText("Last name"), "Rivers");
    await user.type(screen.getByLabelText("Number"), "a7b1");
    await user.click(screen.getByRole("radio", { name: "Receiver" }));
    expect(
      screen.getByRole("img", { name: "Camp card: Rivers, number 71, wide receiver" })
    ).toBeInTheDocument();
  });
});
