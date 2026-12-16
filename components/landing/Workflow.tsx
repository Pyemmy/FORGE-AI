"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { LOVABLE_MESSAGE } from "./content";
import { Face, IPhone, PassView, Scribble } from "./device";
import { Seal } from "./pieces";
import { useReducedMotion, useScrollStep, useSeen } from "./hooks";

const STEPS: { title: string; text: string; tint: string; scene: () => ReactNode }[] = [
  { title: "Paste the brief", text: "FORGE turns your client\u2019s wishes into simple promises.", tint: "#f6f1ea", scene: SceneBrief },
  { title: "FORGE tests it", text: "It signs in as pretend users and tries every door.", tint: "#eef1f4", scene: ScenePeople },
  { title: "Fix what broke", text: "You get the fix in plain words. Paste it into Lovable.", tint: "#fbebe7", scene: SceneBroke },
  { title: "Send the proof", text: "Your client gets one link. It opens on any phone.", tint: "#eaf3ef", scene: ScenePassport },
];
const N = STEPS.length;

/** Scenes are drawn on a 440 by 400 board, then scaled to fit. */
const W = 440;
const H = 400;

/**
 * Four steps, played by scrolling. On wide screens the stage stays pinned while the page moves
 * through it; nothing needs a click. On phones the steps stack.
 */
export function Workflow() {
  const track = useRef<HTMLDivElement>(null);
  const rails = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = useReducedMotion();
  // The step changes in whole numbers; the rail fills smoothly without re-rendering.
  const active = useScrollStep(
    track,
    "pinned",
    (p) => Math.min(N - 1, Math.floor(p * N)),
    (p) => {
      const at = Math.min(0.9999, p) * N;
      rails.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleY(${i < Math.floor(at) ? 1 : i === Math.floor(at) ? Math.max(0.08, at - i) : 0})`;
      });
    },
  );
  const step = STEPS[active] ?? STEPS[0]!;
  const Scene = step.scene;

  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.2) / N) * span, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-24 pt-32 sm:pt-44">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="how-title" className="headline text-[2.6rem] sm:text-[3.8rem]">Brief in. Proof out.</h2>
          <p className="mt-4 text-lg text-muted">Four steps. You stay in charge.</p>
        </div>
        <Link href="/demo/tour" className="pill-btn pill-ghost group self-start md:self-auto">
          Try it yourself
          <span className="nub bg-ink text-white"><Icon name="arrow" size={14} /></span>
        </Link>
      </div>

      {/* wide screens: a pinned stage, moved by scrolling */}
      <div ref={track} className="relative mt-8 hidden lg:block" style={{ height: `${N * 65 + 100}vh` }}>
        <div className="sticky top-0 flex h-screen items-center">
          <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-center gap-16 px-8">
            <ol className="relative grid gap-2 border-l border-line">
              {STEPS.map((s, i) => {
                const on = i === active;
                const past = i < active;
                return (
                  <li key={s.title} className="relative">
                    <span
                      ref={(el) => {
                        rails.current[i] = el;
                      }}
                      aria-hidden
                      className="absolute -left-px top-0 h-full w-[3px] origin-top rounded-full bg-accent"
                      style={{ transform: "scaleY(0)" }}
                    />
                    <button type="button" onClick={() => jump(i)} aria-current={on ? "step" : undefined} className="group block w-full py-4 pl-8 text-left">
                      <span className={`flex items-baseline gap-3 transition-colors duration-300 ${on ? "text-ink" : past ? "text-ink/55 group-hover:text-ink" : "text-ink/35 group-hover:text-ink/70"}`}>
                        <span className="tabular w-5 shrink-0 text-sm font-medium">{i + 1}</span>
                        <span className={`headline transition-[font-size] duration-300 ${on ? "text-[2.1rem]" : "text-[1.4rem]"}`}>{s.title}</span>
                      </span>
                      <span className="disclose" data-open={on}>
                        <span>
                          <span className="block max-w-[26ch] pb-1 pl-8 pt-2 text-[1.1rem] leading-relaxed text-muted">{s.text}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="relative h-[min(38rem,76vh)] overflow-hidden rounded-[36px] transition-colors duration-700" style={{ background: step.tint }}>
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
      <ol className="mx-auto mt-14 grid max-w-xl gap-16 px-5 sm:px-8 lg:hidden">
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
        <span className="tabular text-sm font-medium text-muted">{i + 1}</span>
        <span className="headline text-[1.9rem]">{title}</span>
      </p>
      <p className="mt-2 pl-6 text-[1.05rem] text-muted">{text}</p>
      <div className="relative mt-6 aspect-[440/400] overflow-hidden rounded-[28px]" style={{ background: tint }}>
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
      setK(Math.min(max, (r.width - 32) / W, (r.height - 32) / H));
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

const PROMISES = ["Parents see only their own children", "Tutor notes stay with tutors", "Nobody sees anything signed out"];

function SceneBrief() {
  return (
    <div className="relative h-full w-full">
      {/* the brief, as the client wrote it */}
      <div className="rise-in absolute left-0 top-4 w-[250px] -rotate-2 rounded-[20px] border border-line-soft bg-white p-4">
        <div className="flex items-center gap-2.5">
          <Face name="Parent B" size={32} />
          <div className="leading-tight">
            <p className="text-[12.5px] font-semibold">Brightpath Tutors</p>
            <p className="text-[10.5px] text-muted">The client&rsquo;s brief</p>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-[1.7]">
          Parents follow their child&rsquo;s progress. <mark className="sweep bg-transparent text-ink [animation-delay:600ms]">Parents must only see their own children</mark>, and{" "}
          <mark className="sweep bg-transparent text-ink [animation-delay:1100ms]">never tutor notes</mark>.{" "}
          <mark className="sweep bg-transparent text-ink [animation-delay:1600ms]">Nothing without logging in.</mark>
        </p>
      </div>

      {/* the promises FORGE writes from it */}
      <div className="absolute bottom-4 right-0 grid w-[250px] gap-2">
        {PROMISES.map((t, i) => (
          <p key={t} className="rise-in flex items-center gap-2.5 rounded-[16px] border border-line-soft bg-white px-3.5 py-3 text-[13px] font-medium leading-snug" style={{ animationDelay: `${2000 + i * 250}ms` }}>
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-white"><Icon name="check" size={11} /></span>
            {t}
          </p>
        ))}
      </div>
      <Note className="left-6 top-[262px] -rotate-6 fade-in [animation-delay:2400ms]">3 promises!</Note>
      <Scribble dir="right" width={64} className="absolute left-[52px] top-[306px] rotate-[14deg] text-rust" delay={2600} />
    </div>
  );
}

function ScenePeople() {
  const tries = [
    { who: "Parent A", role: "Pretend parent", door: "Zara's progress", ok: true, word: "Blocked" },
    { who: "Tutor", role: "Pretend tutor", door: "Tutor notes", ok: true, word: "Allowed" },
    { who: "Parent B", role: "Pretend parent", door: "Tutor notes", ok: false, word: "Got in" },
  ];
  return (
    <div className="relative grid h-full w-full content-center gap-6 px-1">
      {tries.map((x, i) => (
        <div key={x.who + x.door} className="flex items-center gap-3">
          <div className="rise-in flex w-[122px] shrink-0 items-center gap-2.5" style={{ animationDelay: `${i * 160}ms` }}>
            <Face name={x.who} size={48} />
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold">{x.who}</span>
              <span className="block text-[10.5px] text-muted">{x.role}</span>
            </span>
          </div>
          <span aria-hidden className="relative h-px flex-1">
            <span className="line-grow absolute inset-0 origin-left border-t-2 border-dashed border-ink/25" style={{ animationDelay: `${400 + i * 350}ms` }} />
          </span>
          <div className="rise-in w-[148px] shrink-0 rounded-[16px] border border-line-soft bg-white p-3" style={{ animationDelay: `${300 + i * 160}ms` }}>
            <p className="flex items-center gap-1.5 text-[12.5px] font-medium">
              <Icon name="lock" size={13} className="text-muted" /> {x.door}
            </p>
            <p className={`pop-in mt-2 flex items-center gap-1.5 text-[12px] font-semibold ${x.ok ? "text-pass" : "text-fail"}`} style={{ animationDelay: `${1300 + i * 350}ms` }}>
              <Icon name={x.ok ? "check" : "cross"} size={12} /> {x.word}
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
      <div className="rise-in absolute left-0 right-0 top-2 rounded-[20px] border border-line-soft bg-white p-4">
        <p className="flex items-start justify-between gap-3 text-[15px] font-semibold leading-snug">
          Tutor notes stay with tutors
          <span className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-fail"><Icon name="cross" size={12} /> Broke</span>
        </p>
        <div className="mt-3 flex items-center gap-2.5">
          <Face name="Parent B" size={32} />
          <p className="text-[12.5px] leading-snug text-muted">A parent could read notes about another family&rsquo;s child.</p>
        </div>
      </div>
      <div className="rise-in absolute bottom-8 left-3 w-[300px] -rotate-1 rounded-[20px] bg-ink p-4 text-paper [animation-delay:700ms]">
        <p className="flex items-center justify-between text-[11.5px] text-board-muted">
          The fix, for Lovable
          <span key={String(copied)} className={`pop-in inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${copied ? "bg-board-pass text-ink" : "bg-white text-ink"}`}>
            <Icon name={copied ? "check" : "copy"} size={11} /> {copied ? "Copied" : "Copy"}
          </span>
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-white">{LOVABLE_MESSAGE}</p>
      </div>
      <Note className="right-0 top-[196px] w-[110px] rotate-6 text-center fade-in [animation-delay:2600ms]">paste it in Lovable</Note>
      <Scribble dir="down-left" width={52} className="absolute right-[44px] top-[272px] text-rust" delay={2700} />
    </div>
  );
}

function ScenePassport() {
  return (
    <div className="relative h-full w-full">
      <div className="rise-in absolute left-1/2 top-0 -translate-x-[58%]">
        <IPhone width={190} finish="orange">
          <PassView status="current" rows={PROMISES.map((text) => ({ text, state: "held" as const }))} />
        </IPhone>
      </div>
      <div aria-hidden className="stamp absolute right-6 top-6 [animation-delay:900ms]">
        <Seal size={104} />
      </div>
      <Note className="left-0 top-[96px] -rotate-6 fade-in text-ink/75 [animation-delay:1600ms]">your client<br />opens this</Note>
      <Scribble dir="right" width={58} className="absolute left-[38px] top-[168px] rotate-12 text-ink/60" delay={1800} />
      <div className="rise-in absolute bottom-6 right-0 flex w-[172px] items-end gap-2 [animation-delay:1300ms]">
        <Face name="Parent A" size={30} />
        <p className="rounded-[16px] rounded-bl-md border border-line-soft bg-white px-3 py-2 text-[12px] leading-snug">
          Thank you! Exactly what we asked for.
        </p>
      </div>
    </div>
  );
}
