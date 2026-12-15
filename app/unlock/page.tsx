import { Suspense } from "react";
import { Brand } from "@/components/Brand";
import { UnlockForm } from "./UnlockForm";

export const metadata = { title: "Unlock" };

export default function UnlockPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Brand href={null} />
        <h1 className="mt-10 text-3xl">The freelancer&rsquo;s side of FORGE</h1>
        <p className="mt-3 text-muted">
          Clients open their Proof Passport from a link and don&rsquo;t need this. Enter the team passcode to manage client apps and run checks.
        </p>
        <Suspense>
          <UnlockForm />
        </Suspense>
      </div>
    </main>
  );
}
