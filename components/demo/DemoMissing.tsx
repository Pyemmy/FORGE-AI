import Link from "next/link";

/** The demo world lives in one browser, so a link opened elsewhere finds nothing. Say so plainly. */
export function DemoMissing({ what }: { what: string }) {
  return (
    <section className="mx-auto my-16 max-w-xl rounded-lg bg-sheet px-8 py-10">
      <h1 className="text-2xl">{what} isn&rsquo;t in this browser</h1>
      <p className="mt-3 text-muted">
        The demo keeps its sample data in the browser that made it. Open the link there, or start the demo again here.
      </p>
      <Link href="/demo" className="btn btn-primary mt-6">Open the demo</Link>
    </section>
  );
}
