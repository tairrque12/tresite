import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SponsorsPage from "../page";
import SuccessPage from "../success/page";

vi.mock("canvas-confetti", () => ({
  default: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () =>
    new URLSearchParams(
      "tier=gold&payment_intent=pi_test&redirect_status=succeeded"
    ),
}));

vi.mock("next/image", () => ({
  default: ({
    alt,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => {
    const { priority, ...rest } = props;
    void priority;
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img alt={alt} {...rest} />;
  },
}));

global.fetch = vi.fn();

describe("SponsorsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders "Invest in the Next Generation" heading', () => {
    render(<SponsorsPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: /invest in the/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Next Generation")).toBeInTheDocument();
  });

  it("does not render expired July 1 countdown, deadline banner, or YOUR BRAND HERE", () => {
    render(<SponsorsPage />);
    expect(screen.queryByTestId("sponsor-countdown")).not.toBeInTheDocument();
    expect(screen.queryByText(/july 1/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/until sponsor deadline/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/your brand here/i)).not.toBeInTheDocument();
  });

  it("previews a sponsor's name where that level actually puts it", async () => {
    const user = userEvent.setup();
    render(<SponsorsPage />);
    await user.type(screen.getByLabelText(/your business on the shirt/i), "Lee Tire");
    expect(screen.getByText("LEE TIRE")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Bronze" }));
    expect(screen.getByText("SPONSOR BOARD")).toBeInTheDocument();
    expect(screen.getByText("LEE TIRE")).toBeInTheDocument();
    expect(screen.queryByText(/try it with your logo/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sponsor for $50" })).toHaveAttribute(
      "href",
      "/sponsors/checkout?tier=bronze"
    );
  });

  it("renders all 5 tier cards with correct prices", () => {
    render(<SponsorsPage />);
    expect(screen.getByTestId("tier-platinum")).toBeInTheDocument();
    expect(screen.getByTestId("tier-gold")).toBeInTheDocument();
    expect(screen.getByTestId("tier-silver")).toBeInTheDocument();
    expect(screen.getByTestId("tier-bronze")).toBeInTheDocument();
    expect(screen.getByTestId("tier-friend")).toBeInTheDocument();
    expect(screen.getByText("$250")).toBeInTheDocument();
    expect(screen.getByText("$150")).toBeInTheDocument();
    expect(screen.getByText("$100")).toBeInTheDocument();
    expect(screen.getByText("$50")).toBeInTheDocument();
    expect(screen.getByText("$25")).toBeInTheDocument();
  });

  it('Platinum card shows "Limited to 5" badge', () => {
    render(<SponsorsPage />);
    expect(screen.getByText("Limited to 5")).toBeInTheDocument();
  });

  it("each CTA button links to checkout with correct tier", () => {
    render(<SponsorsPage />);
    expect(screen.getByTestId("cta-platinum")).toHaveAttribute(
      "href",
      "/sponsors/checkout?tier=platinum"
    );
    expect(screen.getByTestId("cta-gold")).toHaveAttribute(
      "href",
      "/sponsors/checkout?tier=gold"
    );
    expect(screen.getByTestId("cta-friend")).toHaveAttribute(
      "href",
      "/sponsors/checkout?tier=friend"
    );
  });

  it("renders Sweet Feet Academy partner spotlight", () => {
    render(<SponsorsPage />);
    expect(screen.getByTestId("sweet-feet-spotlight")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /partner with the next summit/i })
    ).toBeInTheDocument();
  });

  it("exposes #partner and #inquiry anchors", () => {
    const { container } = render(<SponsorsPage />);
    expect(container.querySelector("#partner")).toBeInTheDocument();
    expect(container.querySelector("#inquiry")).toBeInTheDocument();
    expect(container.querySelector("#levels")).toBeInTheDocument();
  });

  it("inquiry form renders name, organization, email, message fields", () => {
    render(<SponsorsPage />);
    expect(screen.getByLabelText(/^name$/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/business or organization/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^message$/i)).toBeInTheDocument();
  });

  it("contact form submit button renders", () => {
    render(<SponsorsPage />);
    expect(
      screen.getByRole("button", { name: /send message/i })
    ).toBeInTheDocument();
  });

  it("submits inquiry to /api/sponsor-inquiry with enriched message", async () => {
    const user = userEvent.setup();
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    render(<SponsorsPage />);

    await user.type(screen.getByLabelText(/^name$/i), "Jordan Lee");
    await user.type(
      screen.getByLabelText(/business or organization/i),
      "Lee Athletics"
    );
    await user.type(screen.getByLabelText(/^email$/i), "jordan@example.com");
    await user.click(screen.getByRole("radio", { name: /gold · \$150/i }));
    await user.type(
      screen.getByLabelText(/^message$/i),
      "Interested in sponsoring the next summit."
    );
    await user.click(screen.getByTestId("sponsor-inquiry-submit"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/sponsor-inquiry",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      );
    });

    const body = JSON.parse(
      (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body as string
    );
    expect(body.name).toBe("Jordan Lee");
    expect(body.email).toBe("jordan@example.com");
    expect(body.message).toContain("Level of interest: Gold · $150");
    expect(body.message).toContain("Organization: Lee Athletics");
    expect(body.message).toContain("Interested in sponsoring the next summit.");

    expect(
      await screen.findByTestId("sponsor-inquiry-success")
    ).toBeInTheDocument();
  });
});

describe("SponsorsSuccessPage", () => {
  it('renders "THANK YOU FOR INVESTING"', () => {
    render(<SuccessPage />);
    expect(screen.getByText("THANK YOU FOR INVESTING")).toBeInTheDocument();
  });
});
