import type { Metadata, Viewport } from "next";
import { Caveat, Martian_Mono, Mona_Sans } from "next/font/google";
import { SITE_URL, openGraph } from "@/lib/seo";
import "./globals.css";

// Mona Sans: a variable sans with a width axis, built for engineered product type. It
// matches the logo's square, sturdy letters and stretches wide for headlines.
// Martian Mono: a technical mono for the machine's voice: release codes, requests, evidence.
const mona = Mona_Sans({ subsets: ["latin"], variable: "--font-mona", display: "swap", axes: ["wdth"] });
const martian = Martian_Mono({ subsets: ["latin"], variable: "--font-martian", display: "swap", axes: ["wdth"], preload: false });
// Caveat: a handwriting face, used sparingly for the notes a person would scribble beside the work.
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap", weight: ["600", "700"], preload: false });

const DESCRIPTION = "AI builds it. FORGE proves it. Proof that an AI-built client app keeps the client's rules, tied to the release it tested.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "FORGE AI", template: "%s | FORGE AI" },
  description: DESCRIPTION,
  applicationName: "FORGE AI",
  openGraph: openGraph({ title: "FORGE AI", description: DESCRIPTION, path: "/" }),
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1c1c1c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${mona.variable} ${martian.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
