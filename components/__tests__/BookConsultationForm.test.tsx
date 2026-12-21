import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookConsultationForm } from "@/components/BookConsultationForm";

global.fetch = vi.fn();

describe("BookConsultationForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires name and email only; SMS is optional", async () => {
    const user = userEvent.setup();
    render(<BookConsultationForm />);
    await user.click(screen.getByTestId("submit-book"));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("rejects invalid email addresses", async () => {
    const user = userEvent.setup();
    render(<BookConsultationForm />);
    await user.type(screen.getByLabelText(/athlete or parent name/i), "Pat");
    await user.type(screen.getByLabelText(/^email/i), "not-an-email");
    await user.click(screen.getByTestId("submit-book"));

    expect(
      await screen.findByText(/enter a valid email address/i)
    ).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
