import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/sponsors/checkout",
  },
};

export default function SponsorsCheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
