import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import GalleryPage from "../../app/gallery/page";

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

describe("GalleryPage (legacy suite path)", () => {
  it("renders 2026 photo albums heading and three album cards", () => {
    render(<GalleryPage />);
    expect(
      screen.getByRole("heading", { name: /2026 photo albums/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId("album-01")).toBeInTheDocument();
    expect(screen.getByTestId("album-02")).toBeInTheDocument();
    expect(screen.getByTestId("album-03")).toBeInTheDocument();
  });

  it("renders ten real field photos", () => {
    render(<GalleryPage />);
    expect(screen.getAllByTestId("gallery-photo")).toHaveLength(10);
  });
});
