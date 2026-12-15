import type { Metadata } from "next";
import { Tour } from "@/components/tour/Tour";

export const metadata: Metadata = {
  title: "Guided demo",
  description: "Walk through FORGE AI on Brightpath Tutors, a made-up client app: from the client's brief to a Proof Passport.",
};

export default function TourPage() {
  return <Tour />;
}
