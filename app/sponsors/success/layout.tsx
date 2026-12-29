import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/sponsors/success",
  },
};

export default function SponsorsSuccessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
