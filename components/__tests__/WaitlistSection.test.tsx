import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WaitlistSection } from "../WaitlistSection";

describe("WaitlistSection", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the waitlist band with #waitlist anchor and status line", () => {
    render(<WaitlistSection />);
    expect(document.getElementById("waitlist")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /be first when.*next summit opens/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/2026 summit is complete/i)).toBeInTheDocument();
    expect(screen.getByText(/^01$/)).toBeInTheDocument();
    expect(screen.getByText(/^02$/)).toBeInTheDocument();
    expect(screen.getByText(/^03$/)).toBeInTheDocument();
  });

  it("validates email client-side before submitting", async () => {
    const user = userEvent.setup();
    render(<WaitlistSection />);

    await user.click(screen.getByRole("button", { name: /notify me/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/email is required/i);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("posts to /api/waitlist and shows success state", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<WaitlistSection />);

    await user.type(screen.getByLabelText(/^name/i), "Taylor Parent");
    await user.type(screen.getByLabelText(/^email/i), "taylor@example.com");
    await user.type(screen.getByLabelText(/^phone/i), "3345550100");
    await user.click(screen.getByRole("button", { name: /notify me/i }));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/waitlist",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Taylor Parent",
            email: "taylor@example.com",
            phone: "3345550100",
          }),
        })
      );
    });

    expect(await screen.findByTestId("waitlist-success")).toBeInTheDocument();
  });

  it("shows an error state when the waitlist API fails", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ error: "Failed to join waitlist" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<WaitlistSection />);

    await user.type(screen.getByLabelText(/^email/i), "taylor@example.com");
    await user.click(screen.getByRole("button", { name: /notify me/i }));

    expect(await screen.findByTestId("waitlist-error")).toHaveTextContent(
      /failed to join waitlist/i
    );
  });
});
