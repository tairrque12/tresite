import type { Metadata } from "next";
import { Archivo, Teko } from "next/font/google";
import { PostHogAnalytics } from "@/components/PostHogAnalytics";
import { SiteChrome } from "@/components/SiteChrome";
import { StructuredData } from "@/components/StructuredData";
import "./globals.css";

// Teko Bold is the closest open match to the lettering in the Summit shield.
const teko = Teko({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-teko",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.storyssummit.net"),
  title: {
    default: "Story's Signal Caller Summit",
    template: "%s | Story's Signal Caller Summit",
  },
  description:
    "A one-day camp for quarterbacks and wide receivers in Lanett, Alabama. The waitlist for the next Summit is open.",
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
      "A one-day camp for quarterbacks and wide receivers in Lanett, Alabama. The waitlist for the next Summit is open.",
    url: "https://www.storyssummit.net",
    siteName: "Story's Signal Caller Summit",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/og-card.jpg",
        width: 1200,
        height: 630,
        alt: "Story's Signal Caller Summit campers in front of the camp name",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Story's Signal Caller Summit",
    description:
      "A one-day camp for quarterbacks and wide receivers in Lanett, Alabama. The waitlist for the next Summit is open.",
    images: ["/images/og-card.jpg"],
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
      className={`${teko.variable} ${archivo.variable}`}
    >
      <head>
        <StructuredData />
      </head>
      <body className="antialiased">
        <SiteChrome>{children}</SiteChrome>
        <PostHogAnalytics />
      </body>
    </html>
  );
}
