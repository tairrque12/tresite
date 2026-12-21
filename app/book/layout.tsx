import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a 1-on-1 Consultation",
  description:
    "Request a year-round 1-on-1 consultation with Clifford Story, III for QB development, WR training, leadership, and mentorship.",
  alternates: {
    canonical: "/book",
  },
};

export default function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
