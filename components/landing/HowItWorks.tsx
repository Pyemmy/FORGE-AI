"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { Stamp } from "@/components/Stamp";
import { RELEASES } from "./content";

const STEPS: { title: string; body: string; detail: string; visual: () => ReactNode }[] = [
  {
    title: "Read the live app",
    body: "Paste the app's address. FORGE reads the published code the way any visitor's browser does, finds its Supabase project, and gives this exact release a fingerprint.",
    detail: "It also looks for secret keys that should never ship in an app's code.",
    visual: () => <ReadVisual />,
  },
  {
    title: "Turn the brief into rules",
    body: "Claude reads the client's brief and the app's tables, then drafts the rules in plain English. You approve each one, and anything it had to guess is marked.",
    detail: "The client can read every rule without knowing what a database is.",
    visual: () => <RulesVisual />,
  },
  {
    title: "Test with real accounts",
    body: "FORGE signs in as your test accounts and asks the live app for data each one shouldn't see. Every rule ends as held, failed, not tested or couldn't run.",
    detail: "A failure comes with the evidence and a fix prompt to paste into Lovable.",
    visual: () => <TestVisual />,
  },
  {
    title: "Send the Proof Passport",
    body: "When every rule holds, FORGE issues a Passport: one link the client opens on their phone, tied to the release that was tested.",
    detail: "It checks the live app again every time someone opens it.",
    visual: () => <PassportVisual />,
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(Number((hit.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-24 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-[1180px]">
        <div className="max-w-3xl">
          <h2 id="how-title" className="display text-[2.6rem] sm:text-[4rem]">
            From the client&rsquo;s brief to proof they can open
          </h2>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Four steps. The AI does the reading and the writing. The verdicts come from real requests to the live app.
          </p>
        </div>

        <div className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <ol className="relative">
            {/* The progress rail */}
            <span aria-hidden className="absolute bottom-0 left-[1.1rem] top-0 hidden w-px bg-line lg:block" />
            <span
              aria-hidden
              className="absolute left-[1.1rem] top-0 hidden w-px origin-top bg-ink transition-[height] duration-500 ease-out lg:block"
              style={{ height: `${((active + 1) / STEPS.length) * 100}%` }}
            />
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-step={i}
                aria-current={active === i ? "step" : undefined}
                className="relative pb-16 last:pb-0 lg:flex lg:min-h-[72vh] lg:items-center lg:pb-0 lg:pl-16"
              >
                <span
                  aria-hidden
                  className={`absolute left-0 top-1 hidden h-9 w-9 place-items-center rounded-full border text-sm font-semibold transition-colors duration-300 lg:grid ${
                    i <= active ? "border-ink bg-ink text-paper" : "border-line bg-paper text-muted"
                  } ${i === active ? "lg:top-1/2 lg:-translate-y-1/2" : "lg:top-1/2 lg:-translate-y-1/2"}`}
                >
                  {i + 1}
                </span>
                <div className={`transition-opacity duration-500 ${active === i ? "lg:opacity-100" : "lg:opacity-40"}`}>
                  <p className="text-sm font-medium text-muted lg:hidden">Step {i + 1} of 4</p>
                  <h3 className="mt-1 text-[1.75rem] sm:text-[2.25rem]">{s.title}</h3>
                  <p className="mt-4 max-w-[34rem] text-lg text-ink/85">{s.body}</p>
                  <p className="mt-3 max-w-[34rem] text-muted">{s.detail}</p>
                  <div className="mt-8 lg:hidden">{s.visual()}</div>
                </div>
              </li>
            ))}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="dots relative h-[min(36rem,calc(100vh-9rem))] overflow-hidden rounded-[28px] bg-paper-2 p-8">
                {STEPS.map((s, i) => (
                  <div
                    key={s.title}
                    aria-hidden={active !== i}
                    className={`absolute inset-8 flex items-center justify-center transition-[opacity,transform] duration-500 ease-out ${
                      active === i ? "opacity-100" : i < active ? "pointer-events-none -translate-y-4 opacity-0" : "pointer-events-none translate-y-4 opacity-0"
                    }`}
                  >
                    {s.visual()}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`window w-full max-w-[34rem] p-5 sm:p-6 ${className}`}>
      <p className="text-sm font-medium text-muted">{title}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Ok({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2.5 text-sm">
      <Icon name="check" size={17} className="mt-0.5 text-pass-mark" />
      <span>{children}</span>
    </p>
  );
}

function ReadVisual() {
  const files = [
    ["/index.html", "2 KB"],
    ["/assets/index-4a1c9e07.js", "412 KB"],
    ["/assets/vendor-91aa3f.js", "268 KB"],
    ["/assets/index-c9e07d2a.css", "9 KB"],
  ];
  return (
    <Panel title="brightpath-tutors.lovable.app">
      <ul className="grid gap-1.5">
        {files.map(([f, kb]) => (
          <li key={f} className="flex items-center gap-3 rounded-lg bg-paper px-3 py-2">
            <Icon name="file" size={16} className="text-muted" />
            <span className="hash min-w-0 flex-1 truncate text-[0.78rem]">{f}</span>
            <span className="hash text-[0.72rem] text-muted">{kb}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-ink px-4 py-4 text-paper">
        <span className="text-sm text-board-muted">This release</span>
        <span className="hash text-xl tracking-wide">{RELEASES[0]}</span>
      </div>
      <div className="mt-4 grid gap-2">
        <Ok>Supabase project found, with its public key</Ok>
        <Ok>No secret keys in 691 KB of code</Ok>
      </div>
    </Panel>
  );
}

function RulesVisual() {
  return (
    <Panel title="Rulebook, drafted by Claude">
      <p className="rounded-xl bg-paper px-4 py-3 text-sm leading-relaxed text-muted">
        &ldquo;Parents must <mark className="bg-accent-soft px-0.5 text-ink">only ever see their own children</mark>, and must{" "}
        <mark className="bg-accent-soft px-0.5 text-ink">never see tutor notes</mark>.&rdquo;
      </p>
      <ul className="mt-4 grid gap-2.5">
        {[
          { t: "Parents see only their own children", k: "Owner only, on children, as Parent A", a: "Guessed that children.parent_id holds the parent's account." },
          { t: "Tutor notes are visible to tutors only", k: "Tutors only, on tutor_notes, tried as Parent A", a: "" },
        ].map((r) => (
          <li key={r.t} className="rounded-xl border border-line-soft p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-[6px] bg-ink text-paper">
                <Icon name="check" size={13} />
              </span>
              <div className="min-w-0">
                <p className="font-medium">{r.t}</p>
                <p className="mt-0.5 text-xs text-muted">{r.k}</p>
                {r.a && <p className="mt-2 rounded-md bg-note-soft px-2.5 py-1.5 text-xs text-note">{r.a}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function TestVisual() {
  const rows: { who: string; ask: string; got: string; ok: boolean }[] = [
    { who: "No account", ask: "children", got: "Refused", ok: true },
    { who: "Parent A", ask: "Parent B's children", got: "0 rows", ok: true },
    { who: "Parent A", ask: "tutor_notes", got: "2 rows", ok: false },
  ];
  return (
    <Panel title="Live requests, signed in as test accounts">
      <ul className="grid gap-2.5">
        {rows.map((r) => (
          <li key={r.who + r.ask} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl bg-paper px-3 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sheet text-muted">
              <Icon name="user" size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium">{r.who}</span>
              <span className="hash block truncate text-[0.72rem] text-muted">select * from {r.ask}</span>
            </span>
            <span className={`flex items-center gap-1.5 text-sm font-semibold ${r.ok ? "text-pass" : "text-fail"}`}>
              <Icon name={r.ok ? "check" : "cross"} size={16} />
              {r.got}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-xl bg-fail-soft px-4 py-3 text-sm text-ink">
        <span className="font-semibold text-fail">Failed:</span> a parent could read tutor notes. Expected 0 rows.
      </p>
    </Panel>
  );
}

function PassportVisual() {
  return (
    <div className="window w-full max-w-[24rem] p-6 text-center">
      <p className="text-sm text-muted">Brightpath Tutors</p>
      <div className="mt-4 flex justify-center">
        <Stamp status="current" release={RELEASES[0]} date="16 Dec 2026" size={150} animate={false} />
      </div>
      <p className="mt-4 text-lg font-semibold text-pass">Current</p>
      <p className="text-sm text-muted">6 rules held on release {RELEASES[0]}</p>
      <p className="hash mt-5 flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3 text-left text-[0.75rem]">
        <span><span className="font-sans text-muted">Client&rsquo;s link </span>/p/k7m2qx9a</span> <Icon name="copy" size={15} className="text-muted" />
      </p>
    </div>
  );
}
