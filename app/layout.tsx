import type { Metadata } from "next";
import { Bebas_Neue, Plus_Jakarta_Sans } from "next/font/google";
import { PostHogAnalytics } from "@/components/PostHogAnalytics";
import { SiteChrome } from "@/components/SiteChrome";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.storyssummit.net"),
  title: {
    default: "Story's Signal Caller Summit",
    template: "%s | Story's Signal Caller Summit",
  },
  description:
    "Developing Quarterbacks. Building Leaders. Inspiring Excellence. Next Summit waitlist open — Lanett, AL.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Story's Signal Caller Summit",
    description:
      "Developing Quarterbacks. Building Leaders. Inspiring Excellence. Next Summit waitlist open — Lanett, AL.",
    url: "https://www.storyssummit.net",
    siteName: "Story's Signal Caller Summit",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/og-summit.jpg",
        width: 2000,
        height: 1333,
        alt: "Story's Signal Caller Summit group photo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Story's Signal Caller Summit",
    description:
      "Developing Quarterbacks. Building Leaders. Inspiring Excellence. Next Summit waitlist open — Lanett, AL.",
    images: ["/images/og-summit.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${plusJakarta.variable}`}
    >
      <body className="antialiased">
        <SiteChrome>{children}</SiteChrome>
        <PostHogAnalytics />
      </body>
    </html>
  );
}
