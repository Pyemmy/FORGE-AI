import type { Metadata } from "next";
import { openGraph } from "@/lib/seo";
import { Tour } from "@/components/tour/Tour";

const DESCRIPTION = "Walk through FORGE AI on Brightpath Tutors, a made-up client app: from the client's brief to a Proof Passport.";

export const metadata: Metadata = {
  title: "Guided demo",
  description: DESCRIPTION,
  openGraph: openGraph({ title: "The FORGE AI guided demo", description: DESCRIPTION, path: "/tour" }),
};

export default function TourPage() {
  return <Tour />;
}
