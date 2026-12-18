import type { Metadata } from "next";

/** The address links are shared from. Link previews need absolute image URLs. */
export const SITE_URL = "https://useforgeai.vercel.app";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

export const PREVIEW = {
  site: { url: "/og/forge.jpg", alt: "FORGE AI. AI builds it. FORGE proves it." },
  current: { url: "/og/passport-current.jpg", alt: "A sample Proof Passport for Brightpath Tutors, marked Current." },
  out_of_date: { url: "/og/passport-out-of-date.jpg", alt: "A sample Proof Passport for Brightpath Tutors, marked Out of date." },
  broken: { url: "/og/passport-broken.jpg", alt: "A sample Proof Passport for Brightpath Tutors, marked Broken." },
} as const;

/** Open Graph tags for a page: the title, text and picture WhatsApp and others show for a link. */
export function openGraph(o: { title: string; description: string; path: string; image?: keyof typeof PREVIEW }): OpenGraph {
  const img = PREVIEW[o.image ?? "site"];
  return {
    type: "website",
    siteName: "FORGE AI",
    locale: "en_GB",
    title: o.title,
    description: o.description,
    url: o.path,
    images: [{ url: img.url, width: 1200, height: 630, alt: img.alt, type: "image/jpeg" }],
  };
}
