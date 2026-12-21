import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sponsors",
  description:
    "Sponsor the Next Signal Caller Summit. Five partnership levels from $25 Friend to $250 Platinum.",
  alternates: {
    canonical: "/sponsors",
  },
};

export default function SponsorsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
