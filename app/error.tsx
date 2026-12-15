"use client";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error.digest ?? "page error");
  }, [error]);
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-[640px] flex-col justify-center px-6 py-16">
      <h1 className="text-3xl">This page couldn&rsquo;t load.</h1>
      <p className="mt-4 text-lg text-muted">
        FORGE couldn&rsquo;t reach its database or the app it checks. Nothing was changed. Try again in a moment.
        {error.digest && <> Reference <span className="hash">{error.digest}</span>.</>}
      </p>
      <p className="mt-8">
        <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
      </p>
    </main>
  );
}
