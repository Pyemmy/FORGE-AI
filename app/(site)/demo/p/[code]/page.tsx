import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedPassportView } from "@/components/SharedPassport";
import { DEMO_APP } from "@/lib/demo/app";
import { decodeShared, type SharedStatus } from "@/lib/demo/share";
import { openGraph } from "@/lib/seo";

// The Passport link from the guided demo. Everything it shows comes from the link itself.

const SAID: Record<SharedStatus, string> = {
  current: "Current: the live app was still the exact version FORGE tested.",
  out_of_date: "Out of date: the app changed after it was tested.",
  broken: "Broken: a promise broke on the live app.",
};

export async function generateMetadata({ params }: PageProps<"/demo/p/[code]">): Promise<Metadata> {
  const { code } = await params;
  const data = decodeShared(code);
  const description = "A sample Proof Passport from the FORGE guided demo. Brightpath Tutors is made up.";
  if (!data) return { title: "Proof Passport", description, robots: { index: false, follow: false } };
  const title = `${DEMO_APP.client} Proof Passport (demo)`;
  const said = `${SAID[data.status]} ${description}`;
  return {
    title,
    description: said,
    robots: { index: false, follow: false },
    openGraph: openGraph({ title, description: said, path: `/demo/p/${code}`, image: data.status }),
  };
}

export default async function SharedPassportPage({ params }: PageProps<"/demo/p/[code]">) {
  const { code } = await params;
  const data = decodeShared(code);
  if (!data) notFound();
  return <SharedPassportView data={data} client={DEMO_APP.client} builder={DEMO_APP.freelancer} />;
}
