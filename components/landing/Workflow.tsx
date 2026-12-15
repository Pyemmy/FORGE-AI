"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { LOVABLE_MESSAGE } from "./content";
import { Face, IPhone, PassCard, PassView, Scribble, type PassStatus } from "./device";
import { Seal } from "./pieces";
import { clamp, useReducedMotion, useScrollProgress, useSeen } from "./hooks";

const STEPS: { title: string; text: string; tint: string; scene: () => ReactNode }[] = [
  { title: "Reads the brief", text: "Paste the client's brief and the live app's address. FORGE opens the app like any visitor would.", tint: "#f6f1ea", scene: SceneBrief },
  { title: "Writes the rules", text: "AI turns the brief into rules your client can read. Guesses are flagged, and you approve each one.", tint: "#f9ede6", scene: SceneRules },
  { title: "Tests with pretend users", text: "FORGE signs in as made-up people and tries to see what each one shouldn't. It only looks.", tint: "#eef1f4", scene: ScenePeople },
  { title: "Explains what broke", text: "See exactly what leaked, in plain words, with a fix you can paste straight into Lovable.", tint: "#fbebe7", scene: SceneBroke },
  { title: "Hands over the Passport", text: "Every promise held? Your client gets one link on their phone. No account, no jargon.", tint: "#eaf3ef", scene: ScenePassport },
  { title: "Watches every update", text: "Ship a new version and the Passport says Out of date until you check it again.", tint: "#f0efeb", scene: SceneUpdate },
];

/** Scenes are drawn on a 440 by 400 board, then scaled to fit. */
const W = 440;
const H = 400;

/**
 * Six steps, played by scrolling. On wide screens the stage stays pinned while the page moves
 * through it; nothing needs a click. On phones the steps stack.
 */
export function Workflow() {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const p = useScrollProgress(track, "pinned");
  const n = STEPS.length;
  const at = clamp(p, 0, 0.9999) * n;
  const active = Math.floor(at);
  const local = at - active;
  const step = STEPS[active] ?? STEPS[0]!;
  const Scene = step.scene;

  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.15) / n) * span, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-24 pt-28 sm:pt-40">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="how-title" className="headline max-w-[14ch] text-[2.6rem] sm:text-[3.6rem]">From the client&rsquo;s brief to proof</h2>
          <p className="mt-4 max-w-md text-lg text-muted">Six steps. You stay in charge of every one, and AI saves you the hours.</p>
        </div>
        <Link href="/demo/tour" className="pill-btn pill-ghost group self-start md:self-auto">
          Try it yourself
          <span className="nub bg-ink text-white"><Icon name="arrow" size={14} /></span>
        </Link>
      </div>

      {/* wide screens: a pinned stage, moved by scrolling */}
      <div ref={track} className="relative mt-6 hidden lg:block" style={{ height: `${n * 72 + 100}vh` }}>
        <div className="sticky top-0 flex h-screen items-center">
          <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] items-center gap-12 px-8">
            <ol className="relative grid gap-1 border-l border-line pl-0">
              {STEPS.map((s, i) => {
                const on = i === active;
                const past = i < active;
                return (
                  <li key={s.title} className="relative">
                    <span aria-hidden className={`absolute -left-px top-0 h-full w-[3px] origin-top rounded-full bg-accent transition-transform duration-300 ${on || past ? "" : "scale-y-0"}`} style={on ? { transform: `scaleY(${Math.max(0.08, local)})` } : undefined} />
                    <button type="button" onClick={() => jump(i)} aria-current={on ? "step" : undefined} className="group block w-full py-3 pl-7 text-left">
                      <span className={`flex items-baseline gap-3 transition-colors duration-300 ${on ? "text-ink" : past ? "text-ink/55 group-hover:text-ink" : "text-ink/35 group-hover:text-ink/70"}`}>
                        <span className="tabular w-6 shrink-0 text-sm font-medium">{String(i + 1).padStart(2, "0")}</span>
                        <span className={`headline transition-[font-size] duration-300 ${on ? "text-[2rem]" : "text-[1.35rem]"}`}>{s.title}</span>
                      </span>
                      <span className="disclose" data-open={on}>
                        <span>
                          <span className="block max-w-[30ch] pb-1 pl-9 pt-2 text-[1.05rem] leading-relaxed text-muted">{s.text}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="relative h-[min(38rem,76vh)] overflow-hidden rounded-[36px] transition-colors duration-700" style={{ background: step.tint }}>
              <div aria-hidden className="dots absolute inset-0 opacity-70" />
              <p className="absolute left-6 top-5 z-10 text-sm font-medium text-ink/60">
                {String(active + 1).padStart(2, "0")} <span className="text-ink/35">/ {String(n).padStart(2, "0")}</span>
              </p>
              <Fit>
                <div key={active} className="pop-in h-full w-full">
                  <Scene />
                </div>
              </Fit>
            </div>
          </div>
        </div>
      </div>

      {/* phones and tablets: the same steps, stacked */}
      <ol className="mx-auto mt-12 grid max-w-xl gap-10 px-4 sm:px-8 lg:hidden">
        {STEPS.map((s, i) => (
          <MobileStep key={s.title} i={i} title={s.title} text={s.text} tint={s.tint} scene={s.scene} />
        ))}
      </ol>
    </section>
  );
}

function MobileStep({ i, title, text, tint, scene: Scene }: { i: number; title: string; text: string; tint: string; scene: () => ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const seen = useSeen(ref, 0.35);
  return (
    <li ref={ref}>
      <p className="flex items-baseline gap-3">
        <span className="tabular text-sm font-medium text-muted">{String(i + 1).padStart(2, "0")}</span>
        <span className="headline text-[1.75rem]">{title}</span>
      </p>
      <p className="mt-2 text-muted">{text}</p>
      <div className="relative mt-5 aspect-[440/400] overflow-hidden rounded-[26px]" style={{ background: tint }}>
        <div aria-hidden className="dots absolute inset-0 opacity-70" />
        <Fit max={1.2}>{seen ? <Scene /> : null}</Fit>
      </div>
    </li>
  );
}

/** Scales a 440 by 400 scene to fill its box. */
function Fit({ children, max = 1.4 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (!e) return;
      const r = e.contentRect;
      setK(Math.min(max, (r.width - 24) / W, (r.height - 24) / H));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [max]);
  return (
    <div ref={ref} className="absolute inset-0">
      <div className="absolute left-1/2 top-1/2" style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

/* ---------- Scenes: small, honest pictures of each step ---------- */

function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`hand absolute text-[1.55rem] text-rust ${className}`}>{children}</p>;
}

function SceneBrief() {
  const promises = ["Parents must only ever see their own children", "must never see tutor notes", "Nobody should see anything without logging in."];
  return (
    <div className="relative h-full w-full">
      {/* the live app, as a visitor sees it */}
      <div className="rise-in absolute right-0 top-3 w-[250px] rotate-[4deg] overflow-hidden rounded-[16px] bg-white shadow-[0_24px_44px_-26px_rgba(17,18,20,0.5)]">
        <div className="flex items-center gap-1.5 border-b border-line-soft px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#ec6a5e]" />
          <span className="h-2 w-2 rounded-full bg-[#f4bf4f]" />
          <span className="h-2 w-2 rounded-full bg-[#61c554]" />
          <span className="ml-2 flex-1 truncate rounded-full bg-paper px-2.5 py-0.5 text-[9.5px] text-muted">brightpath-tutors.lovable.app</span>
        </div>
        <div className="p-3">
          <p className="text-[12px] font-semibold">Brightpath Tutors</p>
          <p className="text-[10px] text-muted">Parent portal</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {["Tobi", "Zara"].map((c) => (
              <div key={c} className="rounded-[10px] bg-paper p-2">
                <p className="text-[11px] font-medium">{c}</p>
                <span className="mt-1.5 block h-1.5 w-4/5 rounded-full bg-line" />
                <span className="mt-1 block h-1.5 w-3/5 rounded-full bg-line" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="toast-in frost absolute right-[150px] top-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium [animation-delay:500ms]">
        <Icon name="eye" size={13} className="text-rust" /> Opens it like any visitor
      </p>

      {/* the brief */}
      <div className="rise-in absolute bottom-3 left-0 w-[300px] -rotate-2 rounded-[18px] bg-white p-4 shadow-[0_26px_50px_-26px_rgba(17,18,20,0.55)] [animation-delay:150ms]">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-pass-soft text-[12px] font-semibold text-pass">B</span>
          <div className="leading-tight">
            <p className="text-[12.5px] font-semibold">Brightpath Tutors</p>
            <p className="text-[10.5px] text-muted">The client&rsquo;s brief</p>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-[1.7]">
          Parents log in to follow their child&rsquo;s progress. <mark className="sweep bg-transparent text-ink [animation-delay:700ms]">{promises[0]}</mark>, and{" "}
          <mark className="sweep bg-transparent text-ink [animation-delay:1300ms]">{promises[1]}</mark>. <mark className="sweep bg-transparent text-ink [animation-delay:1900ms]">{promises[2]}</mark>
        </p>
      </div>
      <Note className="right-6 top-[215px] -rotate-6 fade-in [animation-delay:2400ms]">3 promises!</Note>
      <Scribble dir="down-left" width={70} className="absolute right-[92px] top-[250px] text-rust" delay={2500} />
    </div>
  );
}

function SceneRules() {
  const rules = [
    { t: "Parents see only their own children", s: "Checked as Parent A" },
    { t: "Tutor notes are visible to tutors only", s: "Checked as Parent B" },
    { t: "Nobody sees anything without signing in", s: "Checked signed out" },
  ];
  return (
    <div className="relative h-full w-full">
      <p className="rise-in frost absolute left-3 top-2 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium">
        <Icon name="spark" size={13} className="text-rust" /> Drafted by AI from the brief
      </p>
      {rules.map((r, i) => (
        <div
          key={r.t}
          className="rise-in absolute left-3 flex w-[330px] items-start gap-3 rounded-[18px] bg-white p-3.5 shadow-[0_18px_36px_-24px_rgba(17,18,20,0.5)]"
          style={{ top: 52 + i * 88, animationDelay: `${200 + i * 220}ms` }}
        >
          <span className="relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-dashed border-line">
            <span className="pop-in absolute -inset-[2px] grid place-items-center rounded-full bg-ink text-white" style={{ animationDelay: `${1700 + i * 380}ms` }}>
              <Icon name="check" size={13} />
            </span>
          </span>
          <span>
            <span className="block text-[14px] font-medium leading-snug">{r.t}</span>
            <span className="mt-0.5 block text-[11px] text-muted">{r.s}</span>
          </span>
        </div>
      ))}
      {/* the guess, on a sticky note */}
      <div className="pop-in absolute right-0 top-[118px] w-[128px] rotate-[7deg] bg-note-soft px-3 pb-3 pt-4 shadow-[0_14px_24px_-16px_rgba(111,74,0,0.6)] [animation-delay:1100ms]">
        <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-3 bg-white/70" />
        <p className="hand text-[1.15rem] leading-[1.05] text-note">Guessed: one parent per child. Check me!</p>
      </div>
      <p className="rise-in absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[12.5px] font-semibold text-white [animation-delay:900ms]">
        <Icon name="check" size={14} /> Approve all 6
      </p>
      <Note className="bottom-2 left-[170px] -rotate-3 fade-in [animation-delay:2700ms] text-ink/75">you&rsquo;re in charge</Note>
    </div>
  );
}

function ScenePeople() {
  const tries = [
    { who: "Parent A", role: "Pretend parent", door: "Zara's progress", ok: true, word: "Blocked" },
    { who: "Tutor", role: "Pretend tutor", door: "Tutor notes", ok: true, word: "Allowed" },
    { who: "Parent B", role: "Pretend parent", door: "Tutor notes", ok: false, word: "Could read" },
  ];
  return (
    <div className="relative grid h-full w-full content-center gap-5 px-1">
      {tries.map((x, i) => (
        <div key={x.who + x.door} className="flex items-center gap-3">
          <div className="rise-in flex w-[118px] shrink-0 items-center gap-2" style={{ animationDelay: `${i * 160}ms` }}>
            <Face name={x.who} size={46} />
            <span className="leading-tight">
              <span className="block text-[12.5px] font-semibold">{x.who}</span>
              <span className="block text-[10px] text-muted">{x.role}</span>
            </span>
          </div>
          <span aria-hidden className="relative h-px flex-1">
            <span className="line-grow absolute inset-0 origin-left border-t-2 border-dashed border-ink/25" style={{ animationDelay: `${400 + i * 350}ms` }} />
          </span>
          <div className="rise-in w-[148px] shrink-0 rounded-[16px] bg-white p-3 shadow-[0_16px_30px_-22px_rgba(17,18,20,0.55)]" style={{ animationDelay: `${300 + i * 160}ms` }}>
            <p className="flex items-center gap-1.5 text-[12.5px] font-medium">
              <Icon name="lock" size={13} className="text-muted" /> {x.door}
            </p>
            <p
              className={`pop-in mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${x.ok ? "bg-pass-soft text-pass" : "bg-fail-soft text-fail"}`}
              style={{ animationDelay: `${1300 + i * 350}ms` }}
            >
              <Icon name={x.ok ? "check" : "cross"} size={11} /> {x.word}
            </p>
          </div>
        </div>
      ))}
      <Note className="bottom-1 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap fade-in text-ink/70 [animation-delay:2600ms]">it only looks. never touches.</Note>
    </div>
  );
}

function SceneBroke() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setCopied(true), 2300);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="relative h-full w-full">
      <div className="rise-in absolute left-0 right-0 top-1 rounded-[20px] bg-white p-4 shadow-[0_20px_40px_-26px_rgba(17,18,20,0.55)]">
        <p className="flex items-start justify-between gap-3 text-[14.5px] font-semibold leading-snug">
          Tutor notes are visible to tutors only
          <span className="shrink-0 rounded-full bg-fail px-2.5 py-0.5 text-[11px] font-semibold text-white">Broke</span>
        </p>
        <div className="mt-3 flex items-center gap-2.5 rounded-[14px] bg-fail-soft px-3 py-2.5">
          <Face name="Parent B" size={30} />
          <p className="text-[12px] leading-snug">Signed in as Parent B, FORGE could read <b>2 tutor notes</b>, one about another family&rsquo;s child.</p>
        </div>
        <p className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
          <span className="rounded-full bg-paper px-2 py-0.5 text-muted">note <span className="text-ink">To•••</span></span>
          <span className="rounded-full bg-paper px-2 py-0.5 text-muted">note <span className="text-ink">Za•••</span></span>
          <span className="rounded-full bg-paper px-2 py-0.5 text-muted">every value masked</span>
        </p>
      </div>
      <div className="rise-in absolute bottom-6 left-3 w-[300px] -rotate-1 overflow-hidden rounded-[20px] bg-ink p-4 text-paper shadow-[0_30px_50px_-30px_rgba(17,18,20,0.8)] [animation-delay:700ms]">
        <p className="flex items-center justify-between text-[11px] text-board-muted">
          <span className="flex items-center gap-1.5"><Icon name="spark" size={12} className="text-board-accent" /> Message for Lovable</span>
          <span key={String(copied)} className={`pop-in inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${copied ? "bg-board-pass text-ink" : "bg-white text-ink"}`}>
            <Icon name={copied ? "check" : "copy"} size={11} /> {copied ? "Copied" : "Copy"}
          </span>
        </p>
        <p className="mt-2 text-[12.5px] leading-relaxed text-white">{LOVABLE_MESSAGE}</p>
      </div>
      <Note className="right-0 top-[222px] w-[110px] rotate-6 text-center fade-in [animation-delay:2600ms]">paste it in Lovable</Note>
      <Scribble dir="down-left" width={52} className="absolute right-[44px] top-[298px] text-rust" delay={2700} />
    </div>
  );
}

function ScenePassport() {
  return (
    <div className="relative h-full w-full">
      <div className="rise-in absolute left-1/2 top-0 -translate-x-[58%]">
        <IPhone width={190} finish="orange" shadow>
          <PassView status="current" rows={["Parents see only their own children", "Tutor notes stay with tutors", "Nobody sees anything signed out"].map((text) => ({ text, state: "held" as const }))} />
        </IPhone>
      </div>
      <div aria-hidden className="stamp absolute right-6 top-6 [animation-delay:900ms]">
        <Seal size={112} spin={false} />
      </div>
      <Note className="left-0 top-[96px] -rotate-6 fade-in text-ink/75 [animation-delay:1600ms]">your client<br />opens this</Note>
      <Scribble dir="right" width={58} className="absolute left-[38px] top-[168px] rotate-12 text-ink/60" delay={1800} />
      <div className="rise-in absolute bottom-6 right-0 flex w-[168px] items-end gap-2 [animation-delay:1300ms]">
        <Face name="Parent A" size={28} />
        <p className="rounded-[16px] rounded-bl-md bg-white px-3 py-2 text-[11.5px] leading-snug shadow-[0_14px_26px_-18px_rgba(17,18,20,0.5)]">
          Thank you! That&rsquo;s exactly what we asked for.
        </p>
      </div>
    </div>
  );
}

function SceneUpdate() {
  const seq: { s: PassStatus; label: string }[] = [
    { s: "current", label: "16 Dec: proof issued" },
    { s: "out_of_date", label: "30 Dec: new version went live" },
    { s: "checking", label: "30 Dec: checking again" },
    { s: "current", label: "31 Dec: proved again" },
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % seq.length), 1700);
    return () => clearInterval(t);
  }, [seq.length]);
  const now = seq[i] ?? seq[0]!;
  return (
    <div className="relative h-full w-full">
      <ol className="absolute inset-x-2 top-3 flex items-center justify-between">
        {seq.map((x, j) => (
          <li key={j} className="relative flex flex-1 items-center">
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors duration-500 ${j <= i ? "bg-ink text-white" : "bg-white text-muted"}`}>{j + 1}</span>
            {j < seq.length - 1 && <span className={`mx-1.5 h-[2px] flex-1 rounded-full transition-colors duration-500 ${j < i ? "bg-ink" : "bg-ink/15"}`} />}
          </li>
        ))}
      </ol>
      <p key={now.label} className="fade-in absolute inset-x-0 top-[50px] text-center text-[13px] font-medium text-ink/80">{now.label}</p>
      {now.s === "out_of_date" && (
        <p className="toast-in frost absolute left-1/2 top-[80px] z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-semibold">
          <Icon name="refresh" size={13} className="text-rust" /> New version published from Lovable
        </p>
      )}
      <div className="absolute left-1/2 top-[94px] w-[290px] -translate-x-1/2">
        <PassCard status={now.s} fields={[{ label: "Tested", value: i === 3 ? "31 Dec 2026" : "16 Dec 2026" }, { label: "Promises held", value: "6 of 6" }]} />
      </div>
      <Note className="-bottom-1 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap text-ink/70">no proof outlives the app it tested</Note>
    </div>
  );
}
