import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { absoluteUrl, ALLOW_INDEXING, SITE_URL } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// The generated opengraph-image route exports as an extensionless file, which
// GitHub Pages serves as application/octet-stream — a content type every social
// crawler rejects. The deploy workflow copies it to a .png alongside; these
// point there so previews resolve on any static host.
const OG_IMAGE_URL = absoluteUrl("/opengraph-image.png");
const OG_IMAGE_ALT =
  "Troy Martial Arts — Kukkiwon-certified Taekwondo in Troy, Michigan since 1980";

export const metadata: Metadata = {
  // Without metadataBase, Next resolves Open Graph and canonical URLs relative
  // to the deploy host, which breaks under the GitHub Pages base path.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Troy Martial Arts | Taekwondo in Troy, MI — Since 1980",
    template: "%s | Troy Martial Arts",
  },
  description:
    "Family-owned Kukkiwon-certified Taekwondo school in Troy, Michigan since 1980. Kids, teens, adults & family classes 6 days a week. 4.9★ from 648 Google reviews. Start your 4-week trial today.",
  keywords: [
    "Taekwondo Troy MI",
    "martial arts Troy Michigan",
    "kids martial arts",
    "taekwondo classes near me",
    "Troy Martial Arts",
  ],
  alternates: { canonical: absoluteUrl("/") },
  // Demo deploys stay out of the index so they can't outrank the real school.
  robots: ALLOW_INDEXING
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
  openGraph: {
    title: "Troy Martial Arts — Taekwondo in Troy, MI Since 1980",
    description:
      "Confidence, discipline & fun for ages 5 to adult. Unlimited classes, flexible schedule, 4.9★ rated. Try 4 weeks with a free uniform.",
    type: "website",
    locale: "en_US",
    siteName: "Troy Martial Arts",
    url: absoluteUrl("/"),
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Troy Martial Arts — Taekwondo in Troy, MI Since 1980",
    description:
      "Confidence, discipline & fun for ages 5 to adult. Unlimited classes, flexible schedule, 4.9★ rated.",
    images: [{ url: OG_IMAGE_URL, alt: OG_IMAGE_ALT }],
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
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
