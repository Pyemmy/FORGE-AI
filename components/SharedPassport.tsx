"use client";
// The demo Passport as a client opens it from a link: full screen on their phone.
// It shows what the link carries and says plainly that the status is from when it was sent.
import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { PassCard, RowMark } from "@/components/landing/device";
import { Cta } from "@/components/landing/ui";
import type { SharedPassport, SharedRowState, SharedStatus } from "@/lib/demo/share";

const SAID: Record<SharedStatus, string> = {
  current: "When this link was sent, the live app was still the exact version FORGE tested.",
  out_of_date: "When this link was sent, the app had changed since it was tested. It needs a new check.",
  broken: "When this link was sent, a promise had broken on the live app.",
};

const WORD: Record<SharedRowState, { word: string; c: string }> = {
  held: { word: "Held", c: "text-pass" },
  broke: { word: "Broke", c: "text-fail" },
  untested: { word: "Not tested", c: "text-muted" },
};

/** Dates in the reader's own time zone once the page is running; UTC until then. */
function useWhen() {
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(true), []);
  const zone = local ? undefined : "UTC";
  return {
    date: (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: zone }),
    time: (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone, timeZoneName: local ? undefined : "short" }),
  };
}

export function SharedPassportView({ data, client, builder }: { data: SharedPassport; client: string; builder: string }) {
  const when = useWhen();
  const held = data.rows.filter((r) => r.state === "held").length;
  const tested = when.date(data.testedAt);
  const notTested = data.rows.filter((r) => r.state === "untested");

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="mx-auto flex max-w-[30rem] items-center justify-between gap-3 px-5 pt-5">
        <span className="flex items-center gap-2 text-[0.95rem] font-semibold">
          <BrandMark size={18} className="text-accent" /> Proof Passport
        </span>
        <Link href="/demo/tour" className="inline-flex min-h-9 items-center rounded-full bg-paper-2 px-3.5 text-[0.8rem] font-medium text-ink transition-colors hover:bg-line-soft">
          Demo sample
        </Link>
      </header>

      <main className="mx-auto max-w-[30rem] px-4 pb-14 pt-4">
        <h1 className="sr-only">{`${client} Proof Passport`}</h1>
        <PassCard
          client={client}
          builder={builder}
          date={tested}
          status={data.status}
          stampKey="shared"
          notch="bg-paper"
          fields={[
            { label: "Tested", value: tested },
            { label: "Version", value: String(data.release) },
          ]}
        />

        <div className="px-1">
          <p className="mt-4 text-[1.02rem] leading-relaxed">{SAID[data.status]}</p>
          <p className="mt-1.5 text-[0.85rem] text-muted">
            Status when this link was sent: {when.date(data.sentAt)}, {when.time(data.sentAt)}.
          </p>
        </div>

        <section aria-labelledby="checked-title" className="mt-7 rounded-[24px] bg-white px-5 pb-2 pt-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="checked-title" className="text-[1.05rem] font-semibold">What was checked</h2>
            <p className="text-[0.85rem] text-muted">
              {held} of {data.rows.length} held
            </p>
          </div>
          <ul className="mt-2">
            {data.rows.map((r) => (
              <li key={r.text} className="flex items-start gap-3 border-t border-line-soft py-3.5 first:border-t-0">
                <span className="pt-0.5">
                  <RowMark state={r.state} size={22} />
                </span>
                <span className="min-w-0 flex-1 text-[0.98rem] leading-snug">{r.text}</span>
                <span className={`shrink-0 pt-0.5 text-[0.85rem] font-semibold ${WORD[r.state].c}`}>{WORD[r.state].word}</span>
              </li>
            ))}
          </ul>
        </section>

        {notTested.length > 0 && (
          <p className="mt-3 px-1 text-[0.85rem] leading-relaxed text-muted">
            Not tested means FORGE tried, but there was no data to compare. Those promises aren&rsquo;t part of this proof.
          </p>
        )}

        <p className="mt-4 rounded-[18px] bg-paper-2 px-4 py-3.5 text-[0.88rem] leading-relaxed text-muted">
          Not a security certificate. Only these promises were checked, on version {data.release} of the app. FORGE only read data: it never added, changed or deleted anything.
        </p>

        <section aria-labelledby="sample-title" className="mt-8 rounded-[24px] bg-ink px-5 pb-6 pt-5 text-white">
          <p id="sample-title" className="flex items-center gap-2 text-[0.98rem] font-semibold">
            <Icon name="eye" size={17} className="text-board-accent" /> A sample from FORGE&rsquo;s guided demo
          </p>
          <p className="mt-2 text-[0.9rem] leading-relaxed text-white/70">
            {client} and everyone in it are made up. A real Passport checks the live app again every time it&rsquo;s opened. This sample shows the status from the moment the link was sent.
          </p>
          <Cta href="/demo/tour" small className="mt-5">
            Try the guided demo
          </Cta>
        </section>

        <p className="mt-10 text-center text-[0.8rem] text-muted">Checked with FORGE. AI builds it. FORGE proves it.</p>
      </main>
    </div>
  );
}
