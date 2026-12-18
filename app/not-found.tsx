import Link from "next/link";
import { BrandMark } from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center px-6 py-16">
      <BrandMark size={28} className="text-accent" />
      <h1 className="mt-8 text-3xl">There&rsquo;s nothing at this address.</h1>
      <p className="mt-4 text-lg text-muted">
        If someone sent you a Proof Passport link, check that it was copied in full. Passport links end in a short code, like /p/k7m2qx9a.
      </p>
      <p className="mt-8">
        <Link href="/demo" className="link">Go to FORGE</Link>
      </p>
    </main>
  );
}
