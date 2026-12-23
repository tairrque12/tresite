import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GalleryPage from "../page";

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

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("GalleryPage", () => {
  it("renders a single h1", () => {
    render(<GalleryPage />);
    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/find yourself out there/i);
  });

  it("renders all three 2026 album links with exact real URLs", () => {
    render(<GalleryPage />);

    const drive = screen.getByTestId("album-01");
    expect(drive).toHaveAttribute(
      "href",
      "https://drive.google.com/drive/folders/1mQw6ur_gbYbTlh-sR7KpL7JY7n-PKuwy"
    );
    expect(drive).toHaveTextContent(/google drive photos/i);

    const cecii = screen.getByTestId("album-02");
    expect(cecii).toHaveAttribute(
      "href",
      "https://capturedbycecii.pixieset.com/storyssignalcallersummit/#"
    );
    expect(cecii).toHaveTextContent(/captured by cecii/i);

    const swint = screen.getByTestId("album-03");
    expect(swint).toHaveAttribute(
      "href",
      "https://visionsbyswint10.pixieset.com/storysignalcallersummit/"
    );
    expect(swint).toHaveTextContent(/visions by swint/i);
  });

  it("renders the On the field in Lanett photo grid with real camp photos", () => {
    render(<GalleryPage />);
    expect(
      screen.getByRole("heading", { name: /on the field/i })
    ).toBeInTheDocument();

    const photos = screen.getAllByTestId("gallery-photo");
    expect(photos).toHaveLength(10);

    expect(
      screen.getByAltText(
        /athletes, coaches, and families gathered on the field/i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/clifford story, iii, founder/i)
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/clifford story, iii with family members/i)
    ).toBeInTheDocument();
  });

  it("opens a photo and steps through the set, wrapping at the ends", async () => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    const user = userEvent.setup();
    render(<GalleryPage />);
    await user.click(screen.getAllByTestId("gallery-photo")[0]);
    expect(screen.getByText("1 of 10")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("10 of 10")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("1 of 10")).toBeInTheDocument();
  });

  it("renders waitlist CTA linking to /#waitlist", () => {
    render(<GalleryPage />);
    expect(
      screen.getByRole("heading", {
        name: /be in the next one/i,
      })
    ).toBeInTheDocument();

    const cta = screen.getByTestId("gallery-waitlist-cta");
    expect(cta).toHaveAttribute("href", "/#waitlist");
    expect(cta).toHaveTextContent(/join next summit waitlist/i);
  });

  it("does not render YOUR BRAND HERE, July 1 countdown, or clip-path", () => {
    const { container } = render(<GalleryPage />);
    expect(screen.queryByText(/your brand here/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/july 1/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/00\s*00\s*00\s*00/)).not.toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/clip-path/i);
  });
});
