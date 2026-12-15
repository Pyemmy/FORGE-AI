"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { BRIEF_LINES, LOVABLE_MESSAGE, RULES } from "./content";
import { Avatar, GlowCard, PhonePassport, Seal } from "./pieces";
import { useInView, useReducedMotion } from "./hooks";

const STEPS: { title: string; sub: string; text: string; tags: string[]; scene: () => ReactNode }[] = [
  {
    title: "Reads the brief",
    sub: "What the client asked for, in their words",
    text: "Paste the client's brief and the address of the live app. FORGE opens the app the way any visitor would. It needs no passwords to your database and no access to Lovable.",
    tags: ["Client brief", "Live app", "No extra access"],
    scene: SceneBrief,
  },
  {
    title: "Writes the rules",
    sub: "Plain sentences the client can read",
    text: "AI turns the brief into short rules like “Parents see only their own children.” Anything it had to guess is marked, and nothing is tested until you approve it.",
    tags: ["Drafted by AI", "Approved by you", "Guesses marked"],
    scene: SceneRules,
  },
  {
    title: "Tests with pretend users",
    sub: "Signs in as each kind of person",
    text: "FORGE signs in as a made-up parent, another parent and a tutor, then tries to see what each one shouldn't. It only looks. It never adds, changes or deletes anything.",
    tags: ["Real sign-ins", "Looks only", "Every rule"],
    scene: ScenePeople,
  },
  {
    title: "Explains what broke",
    sub: "Who could see what, and how to fix it",
    text: "When a rule breaks, you see exactly what a pretend user could see, in two plain sentences, plus a message you can paste straight into Lovable to fix it.",
    tags: ["Plain English", "Ready-to-paste fix"],
    scene: SceneBroke,
  },
  {
    title: "Hands over the Passport",
    sub: "One link your client opens on their phone",
    text: "When every rule holds, FORGE issues a Proof Passport: what was checked, on which version of the app, and what wasn't tested. Your client needs no account to open it.",
    tags: ["One link", "No login for clients", "Honest about gaps"],
    scene: ScenePassport,
  },
  {
    title: "Watches every update",
    sub: "The proof knows when it's out of date",
    text: "Ship a new version and the Passport says Out of date until you check it again. If a rule breaks on the new version, it says Broken. No proof outlives the app it tested.",
    tags: ["Living Proof", "Re-check in one click"],
    scene: SceneUpdate,
  },
];

/** An accordion list of what FORGE does, with a glowing scene card that follows the open row. */
export function Workflow() {
  const [open, setOpen] = useState(0);
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, "-20% 0px -20% 0px");
  const reduced = useReducedMotion();
  const base = useId();

  // Moves on by itself while it's on screen, until the visitor takes over.
  useEffect(() => {
    if (!inView || touched || reduced) return;
    const t = setInterval(() => setOpen((o) => (o + 1) % STEPS.length), 5200);
    return () => clearInterval(t);
  }, [inView, touched, reduced]);

  const Scene = STEPS[open]?.scene ?? SceneBrief;

  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-24 px-4 pt-28 sm:px-8 sm:pt-40">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="how-title" className="headline max-w-[13ch] text-[2.6rem] sm:text-[3.6rem]">From the client&rsquo;s brief to proof</h2>
            <p className="mt-4 max-w-md text-lg text-muted">Six steps. You stay in charge of every one, and AI saves you the hours.</p>
          </div>
          <Link href="/demo/tour" className="pill-btn pill-ghost group self-start pr-2 md:self-auto">
            Try it yourself
            <span className="nub bg-ink text-white"><Icon name="arrow" size={14} /></span>
          </Link>
        </div>

        <div ref={ref} className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
          <ul className="border-b border-line">
            {STEPS.map((s, i) => {
              const on = open === i;
              return (
                <li key={s.title} className="border-t border-line">
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={`${base}-t${i}`}
                      aria-expanded={on}
                      aria-controls={`${base}-p${i}`}
                      onClick={() => {
                        setTouched(true);
                        setOpen(i);
                      }}
                      className="group flex w-full items-center gap-5 py-5 text-left sm:py-6"
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`headline block text-[1.45rem] transition-colors duration-300 sm:text-[1.75rem] ${on ? "text-ink" : "text-ink/55 group-hover:text-ink"}`}>
                          {s.title}
                        </span>
                        <span className="mt-1 block text-sm font-normal tracking-normal text-muted">{s.sub}</span>
                      </span>
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-300 ${on ? "rotate-45 bg-accent-strong text-white" : "bg-paper-2 text-ink group-hover:bg-line-soft"}`}>
                        <Icon name="plus" size={16} />
                      </span>
                    </button>
                  </h3>
                  <div id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-t${i}`} className="disclose" data-open={on} inert={!on}>
                    <div>
                      <p className="max-w-[52ch] pb-4 text-muted">{s.text}</p>
                      <ul className="flex flex-wrap gap-2 pb-6">
                        {s.tags.map((t) => (
                          <li key={t} className="rounded-full bg-paper-2 px-3 py-1 text-xs font-medium text-ink/75">{t}</li>
                        ))}
                      </ul>
                      <div className="pb-6 lg:hidden">
                        <GlowCard glow={i} className="grid aspect-[4/3.4] place-items-center rounded-[24px] p-5">
                          {on && <s.scene />}
                        </GlowCard>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="hidden lg:block">
            <div className="sticky top-28">
              <GlowCard glow={open} className="grid aspect-[5/4.4] place-items-center rounded-[32px] p-10 transition-[background] duration-700">
                <div key={open} className="pop-in w-full">
                  <Scene />
                </div>
              </GlowCard>
              {!touched && !reduced && (
                <div aria-hidden className="mt-4 flex gap-1.5">
                  {STEPS.map((s, i) => (
                    <span key={s.title} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                      <span className={`block h-full rounded-full bg-ink ${i < open ? "w-full" : i === open ? "w-full origin-left" : "w-0"}`} style={i === open ? { animation: inView ? "line-grow 5.2s linear both" : "none" } : undefined} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Scenes: small, honest pictures of each step ---------- */

function SceneBrief() {
  return (
    <div className="frost mx-auto w-full max-w-[25rem] rounded-[22px] p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-pass-soft font-semibold text-pass">B</span>
        <div>
          <p className="font-semibold">Brightpath Tutors</p>
          <p className="text-xs text-muted">The client&rsquo;s brief</p>
        </div>
      </div>
      <p className="mt-4 text-[0.98rem] leading-relaxed">
        {BRIEF_LINES.map((l) =>
          l.mark ? (
            <mark key={l.text} className="rounded bg-accent-soft px-0.5 text-ink">{l.text}</mark>
          ) : (
            <span key={l.text}>{l.text}</span>
          ),
        )}
      </p>
      <p className="mt-4 flex items-center gap-2 text-xs font-medium text-rust">
        <Icon name="spark" size={14} /> 3 promises found in the brief
      </p>
    </div>
  );
}

function SceneRules() {
  const rules = [RULES[1], RULES[2], RULES[0]];
  return (
    <div className="mx-auto grid w-full max-w-[25rem] gap-2.5">
      {rules.map((r, i) => (
        <div key={r} className="frost rise-in flex items-start gap-3 rounded-2xl p-4" style={{ animationDelay: `${i * 140}ms` }}>
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-ink text-white"><Icon name="check" size={12} /></span>
          <div>
            <p className="text-[0.95rem] font-medium leading-snug">{r}</p>
            {i === 0 && <p className="mt-2 inline-block rounded-full bg-note-soft px-2.5 py-1 text-xs text-note">Guessed: each child belongs to one parent</p>}
          </div>
        </div>
      ))}
      <p className="frost rise-in justify-self-start rounded-full px-4 py-2 text-xs font-medium [animation-delay:450ms]">3 of 6 approved</p>
    </div>
  );
}

function ScenePeople() {
  const people = [["Parent A", "accent"], ["Parent B", "accent"], ["Tutor", "ink"]] as const;
  return (
    <div className="mx-auto grid w-full max-w-[24rem] gap-2.5">
      {people.map(([n, tone], i) => (
        <div key={n} className="frost rise-in flex items-center gap-3 rounded-2xl px-4 py-3" style={{ animationDelay: `${i * 150}ms` }}>
          <Avatar name={n} tone={tone} />
          <span className="flex-1 font-medium">{n}<span className="block text-xs font-normal text-muted">Made-up test person</span></span>
          <span className="flex items-center gap-1 text-xs font-semibold text-pass"><Icon name="check" size={14} /> Signed in</span>
        </div>
      ))}
      <p className="frost rise-in flex items-center gap-2 rounded-2xl px-4 py-3 text-sm [animation-delay:500ms]">
        <Icon name="eye" size={18} className="text-rust" /> Looks only. Never changes anything.
      </p>
    </div>
  );
}

function SceneBroke() {
  return (
    <div className="mx-auto grid w-full max-w-[26rem] gap-2.5">
      <div className="frost rounded-2xl p-4">
        <p className="flex items-center justify-between gap-3 font-medium">
          {RULES[2]}
          <span className="shrink-0 rounded-full bg-fail px-2.5 py-0.5 text-xs font-semibold text-white">Broke</span>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">Signed in as a parent, FORGE could read 2 private tutor notes, one about another family&rsquo;s child.</p>
      </div>
      <div className="rise-in rounded-2xl bg-ink p-4 text-paper [animation-delay:250ms]">
        <p className="flex items-center justify-between text-xs text-board-muted">
          Message for Lovable
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-medium text-ink"><Icon name="copy" size={12} /> Copy</span>
        </p>
        <p className="mt-2 text-sm leading-relaxed">{LOVABLE_MESSAGE}</p>
      </div>
    </div>
  );
}

function ScenePassport() {
  return (
    <div className="relative mx-auto flex w-full max-w-[26rem] items-center justify-center">
      <PhonePassport
        status="current"
        width={210}
        rows={RULES.slice(0, 3).map((t) => ({ text: t, state: "held" as const }))}
      />
      <Seal size={118} className="absolute -right-1 top-6 sm:right-2" />
    </div>
  );
}

function SceneUpdate() {
  const items = [
    { d: "16 Dec", t: "Proof issued", s: "Current", c: "bg-pass-soft text-pass" },
    { d: "30 Dec", t: "New version published", s: "Out of date", c: "bg-stale-soft text-ink" },
    { d: "30 Dec", t: "Checked again", s: "Broken", c: "bg-fail-soft text-fail" },
  ];
  return (
    <ol className="mx-auto grid w-full max-w-[24rem] gap-2.5">
      {items.map((x, i) => (
        <li key={x.t} className="frost rise-in flex items-center gap-3 rounded-2xl px-4 py-3" style={{ animationDelay: `${i * 180}ms` }}>
          <span className="w-14 shrink-0 text-xs text-muted">{x.d}</span>
          <span className="flex-1 text-sm font-medium">{x.t}</span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${x.c}`}>{x.s}</span>
        </li>
      ))}
    </ol>
  );
}
