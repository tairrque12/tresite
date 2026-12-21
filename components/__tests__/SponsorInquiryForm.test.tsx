import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SponsorInquiryForm } from "@/components/SponsorInquiryForm";

global.fetch = vi.fn();

describe("SponsorInquiryForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows field errors when required values are missing", async () => {
    const user = userEvent.setup();
    render(<SponsorInquiryForm />);
    await user.click(screen.getByTestId("sponsor-inquiry-submit"));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/message is required/i)).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("shows an error banner when the API fails", async () => {
    const user = userEvent.setup();
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: "Failed to send email" }),
    });

    render(<SponsorInquiryForm />);
    await user.type(screen.getByLabelText(/^name$/i), "Alex");
    await user.type(screen.getByLabelText(/^email$/i), "alex@example.com");
    await user.type(screen.getByLabelText(/^message$/i), "Hello");
    await user.click(screen.getByTestId("sponsor-inquiry-submit"));

    expect(
      await screen.findByTestId("sponsor-inquiry-error")
    ).toHaveTextContent(/failed to send email/i);
  });
});
