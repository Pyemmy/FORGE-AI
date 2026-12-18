import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedPassportView } from "@/components/SharedPassport";
import { DEMO_APP } from "@/lib/demo/app";
import { decodeShared } from "@/lib/demo/share";

// The Passport link from the guided demo. Everything it shows comes from the link itself.

export async function generateMetadata({ params }: PageProps<"/demo/p/[code]">): Promise<Metadata> {
  const { code } = await params;
  const ok = decodeShared(code) !== null;
  return {
    title: ok ? `${DEMO_APP.client} Proof Passport (demo)` : "Proof Passport",
    description: "A sample Proof Passport from the FORGE guided demo. Brightpath Tutors is made up.",
    robots: { index: false, follow: false },
  };
}

export default async function SharedPassportPage({ params }: PageProps<"/demo/p/[code]">) {
  const { code } = await params;
  const data = decodeShared(code);
  if (!data) notFound();
  return <SharedPassportView data={data} client={DEMO_APP.client} builder={DEMO_APP.freelancer} />;
}
