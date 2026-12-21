import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BookPage from "../page";
import { buildBookApiPayload } from "@/components/BookConsultationForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

global.fetch = vi.fn();

async function fillRequiredBookFields() {
  const user = userEvent.setup();
  await user.type(
    screen.getByLabelText(/athlete or parent name/i),
    "John Doe"
  );
  await user.type(screen.getByLabelText(/^email/i), "john@example.com");
  return user;
}

describe("buildBookApiPayload", () => {
  it("maps compact form fields onto the existing /api/book shape", () => {
    const payload = buildBookApiPayload({
      name: "Jordan Lee",
      email: "jordan@example.com",
      phone: "555-123-4567",
      role: "parent",
      focus: "qb",
      format: "virtual",
      goal: "Improve reads",
      sms: true,
    });

    expect(payload).toEqual({
      firstName: "Jordan",
      lastName: "Lee",
      email: "jordan@example.com",
      phone: "555-123-4567",
      bookingType: "individual",
      ageRange: "na",
      skillLevel: "na",
      positions: ["qb"],
      sessionFormat: "virtual",
      preferredDate: "To be scheduled",
      sessionGoals: expect.stringContaining("Focus: QB Development"),
      howHeard: "website",
    });
    expect(payload.sessionGoals).toContain("Preferred format: Virtual · Zoom");
    expect(payload.sessionGoals).toContain("Goal: Improve reads");
    expect(payload.sessionGoals).toContain("SMS updates: opted in");
  });

  it("maps coach role to school booking type and missing phone/format safely", () => {
    const payload = buildBookApiPayload({
      name: "Coach Sam",
      email: "sam@example.com",
      phone: "",
      role: "coach",
      focus: "leadership",
      format: "",
      goal: "",
      sms: false,
    });

    expect(payload.bookingType).toBe("school");
    expect(payload.phone).toBe("Not provided");
    expect(payload.sessionFormat).toBe("in-person");
    expect(payload.positions).toEqual(["na"]);
    expect(payload.lastName).toBe("Sam");
  });
});

describe("BookPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Book a 1-on-1 Consultation heading", () => {
    render(<BookPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: /book a 1-on-1/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Consultation")).toBeInTheDocument();
  });

  it('renders "Year-round training" eyebrow', () => {
    render(<BookPage />);
    expect(screen.getByText(/year-round training/i)).toBeInTheDocument();
  });

  it("renders compact consultation form fields and pills", () => {
    render(<BookPage />);
    expect(
      screen.getByLabelText(/athlete or parent name/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^phone/i)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /^parent$/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /^athlete$/i })).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /coach \/ team \/ school/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /qb development/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /wr training/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /in-person · lanett, al/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^goal/i)).toBeInTheDocument();
    expect(screen.getByTestId("sms-consent-book")).toBeInTheDocument();
    expect(screen.getByTestId("submit-book")).toBeInTheDocument();
  });

  it("does not render the old 4-step multi-field booking flow", () => {
    render(<BookPage />);
    expect(screen.queryByLabelText(/first name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/last name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/type of booking/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/age range/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/skill level/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/preferred date/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/session goals/i)).not.toBeInTheDocument();
  });

  it("shows validation error when submitting empty form", async () => {
    const user = userEvent.setup();
    render(<BookPage />);
    await user.click(screen.getByTestId("submit-book"));

    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    });
  });

  it("email input has correct type attribute for validation", () => {
    render(<BookPage />);
    expect(screen.getByLabelText(/^email/i)).toHaveAttribute("type", "email");
  });

  it("posts mapped payload to /api/book and shows success", async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<BookPage />);
    const user = await fillRequiredBookFields();
    await user.click(screen.getByRole("radio", { name: /wr training/i }));
    await user.click(
      screen.getByRole("radio", { name: /virtual · zoom/i })
    );
    await user.type(
      screen.getByLabelText(/^goal/i),
      "Work on separation and releases."
    );
    await user.click(screen.getByTestId("sms-consent-book"));
    await user.click(screen.getByTestId("submit-book"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/book",
        expect.objectContaining({ method: "POST" })
      );
    });

    const body = JSON.parse(
      (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body as string
    );
    expect(body.firstName).toBe("John");
    expect(body.lastName).toBe("Doe");
    expect(body.email).toBe("john@example.com");
    expect(body.bookingType).toBe("individual");
    expect(body.positions).toEqual(["wr"]);
    expect(body.sessionFormat).toBe("virtual");
    expect(body.preferredDate).toBe("To be scheduled");
    expect(body.sessionGoals).toContain("Focus: WR Training");

    expect(await screen.findByTestId("book-success")).toBeInTheDocument();
    expect(screen.getByText(/john doe/i)).toBeInTheDocument();
    expect(screen.getByText(/john@example.com/i)).toBeInTheDocument();
  });

  it("renders session focuses including Mentorship", () => {
    render(<BookPage />);
    expect(screen.getByLabelText("Session focuses")).toBeInTheDocument();
    expect(screen.getAllByText("QB Development").length).toBeGreaterThan(0);
    expect(screen.getAllByText("WR Training").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Leadership & Life").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Mentorship").length).toBeGreaterThan(0);
  });

  it('"cliffstoryiii@gmail.com" contact info renders', () => {
    render(<BookPage />);
    const emails = screen.getAllByText("cliffstoryiii@gmail.com");
    expect(emails.length).toBeGreaterThan(0);
  });

  it("renders What happens next steps", () => {
    render(<BookPage />);
    expect(screen.getByText(/what happens next/i)).toBeInTheDocument();
    expect(
      screen.getByText(/responds within 24 hours/i)
    ).toBeInTheDocument();
  });
});
