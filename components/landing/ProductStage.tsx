"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { FAILING, LOVABLE_MESSAGE, RULES } from "./content";
import { Avatar, PhonePassport, type PhoneRow, type PhoneStatus } from "./pieces";
import { clamp, sleep, useReducedMotion, useScrollProgress, useSeen } from "./hooks";

type Row = "wait" | "check" | "held" | "broke";
type Phase = "ready" | "signin" | "running" | "broke" | "fixing" | "rerun" | "done";

const PEOPLE = [
  { name: "Parent A", role: "Parent" },
  { name: "Parent B", role: "Parent" },
  { name: "Tutor", role: "Tutor" },
];

/**
 * The hero's product moment. A laptop shows FORGE checking a client's app; a phone shows
 * the client's Passport. One rule breaks, FORGE explains it and writes the fix, the rule
 * holds on the re-check and the Passport turns Current. The laptop flattens as you scroll.
 */
export function ProductStage() {
  const ref = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const seen = useSeen(windowRef, 0.2);
  const reduced = useReducedMotion();
  const scroll = useScrollProgress(ref, "through");
  const [rows, setRows] = useState<Row[]>(RULES.map(() => "wait"));
  const [phase, setPhase] = useState<Phase>("ready");
  const run = useRef(0);

  const finish = useCallback(() => {
    setRows(RULES.map(() => "held"));
    setPhase("done");
  }, []);

  const play = useCallback(async () => {
    const me = ++run.current;
    const alive = () => run.current === me;
    setRows(RULES.map(() => "wait"));
    setPhase("ready");
    await sleep(700);
    if (!alive()) return;
    setPhase("signin");
    await sleep(1300);
    if (!alive()) return;
    setPhase("running");
    for (let i = 0; i < RULES.length; i++) {
      setRows((r) => r.map((x, j) => (j === i ? "check" : x)));
      await sleep(520);
      if (!alive()) return;
      setRows((r) => r.map((x, j) => (j === i ? (i === FAILING ? "broke" : "held") : x)));
      await sleep(i === FAILING ? 700 : 180);
      if (!alive()) return;
    }
    setPhase("broke");
    await sleep(3600);
    if (!alive()) return;
    setPhase("fixing");
    await sleep(1500);
    if (!alive()) return;
    setPhase("rerun");
    setRows((r) => r.map((x, j) => (j === FAILING ? "check" : x)));
    await sleep(1100);
    if (!alive()) return;
    finish();
  }, [finish]);

  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      run.current++;
      finish();
      return;
    }
    void play();
    return () => {
      run.current++;
    };
  }, [seen, reduced, play, finish]);

  const done = rows.filter((r) => r === "held" || r === "broke").length;
  const brokeCount = rows.filter((r) => r === "broke").length;
  const checkingIndex = rows.findIndex((r) => r === "check");
  const headline =
    phase === "ready" ? "Ready to check 6 rules"
    : phase === "signin" ? "Signing in as pretend users"
    : phase === "running" ? `Checking rule ${checkingIndex >= 0 ? checkingIndex + 1 : done} of 6`
    : phase === "broke" || phase === "fixing" ? `${brokeCount} of 6 rules broke`
    : phase === "rerun" ? "Checking the fix"
    : "All 6 rules held";

  const status: { text: string; short: string; cls: string; dot: string } =
    phase === "done" ? { text: "Proof ready", short: "Proof ready", cls: "bg-pass-soft text-pass", dot: "bg-pass-mark" }
    : phase === "broke" || phase === "fixing" ? { text: "1 rule broke", short: "1 broke", cls: "bg-fail-soft text-fail", dot: "bg-fail" }
    : { text: "Checking the live app", short: "Checking", cls: "bg-accent-soft/70 text-rust", dot: "bg-accent glow-breathe" };

  const phoneStatus: PhoneStatus = phase === "done" ? "current" : "waiting";
  const phoneRows: PhoneRow[] = RULES.slice(0, 4).map((t, i) => ({
    text: t,
    state: phase === "done" ? "held" : rows[i] === "held" ? "held" : "pending",
  }));

  // Tilted back at first, flat by the time it fills the screen.
  const t = reduced ? 0 : clamp(1 - (scroll - 0.1) / 0.28);
  const signedIn = phase !== "ready" && phase !== "signin";

  return (
    <div ref={ref} className="relative mx-auto max-w-[1120px] px-1">
      {/* furnace light behind the device */}
      <div aria-hidden className="pointer-events-none absolute inset-x-[-12%] top-[8%] -z-10 h-[90%] [mask-image:radial-gradient(60%_55%_at_50%_50%,#000_30%,transparent_75%)]">
        <div className="stripes-warm drift glow-breathe h-full w-full" />
      </div>

      <div ref={windowRef} className="relative lg:mr-[210px]">
      <div style={{ perspective: "1800px" }}>
        <figure
          aria-label="FORGE checking Brightpath Tutors, a made-up client app"
          className="relative mx-auto origin-top overflow-hidden rounded-[22px] border border-white/80 bg-white text-left shadow-[0_2px_0_rgba(255,255,255,0.8)_inset,0_50px_100px_-40px_rgba(120,45,18,0.55)] will-change-transform sm:rounded-[26px]"
          style={{ transform: `rotateX(${t * 16}deg) scale(${0.95 + (1 - t) * 0.05})`, transition: "transform 120ms linear" }}
        >
          {/* app bar */}
          <div className="flex h-12 items-center gap-3 border-b border-line-soft px-4 sm:h-14 sm:px-6">
            <BrandMark size={18} className="text-accent" />
            <p className="truncate text-sm font-medium">Brightpath Tutors</p>
            <span className={`ml-auto inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors duration-500 ${status.cls}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              <span key={status.text} className="fade-in"><span className="sm:hidden">{status.short}</span><span className="hidden sm:inline">{status.text}</span></span>
            </span>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_19rem]">
            {/* the rules */}
            <div className="px-4 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
              <p className="text-sm text-muted">The client&rsquo;s rules</p>
              <p aria-live="polite" className="headline mt-1 text-[1.6rem] sm:text-[2.2rem]">
                <span key={headline} className="fade-in inline-block">{headline}</span>
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-paper-2">
                <div
                  className={`h-full rounded-full transition-[width,background-color] duration-500 ${phase === "done" ? "bg-pass-mark" : brokeCount ? "bg-fail" : "bg-accent"}`}
                  style={{ width: `${(done / 6) * 100}%` }}
                />
              </div>
              <ol className="mt-4 grid gap-1.5">
                {RULES.map((r, i) => (
                  <li
                    key={r}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-[background-color,opacity] duration-500 sm:py-3 ${
                      rows[i] === "broke" ? "bg-fail-soft" : rows[i] === "check" ? "bg-paper" : ""
                    } ${rows[i] === "wait" ? "opacity-50" : ""}`}
                  >
                    <Mark state={rows[i] ?? "wait"} />
                    <span className="min-w-0 flex-1 text-[0.92rem] leading-snug sm:text-[1.02rem]">{r}</span>
                    <Word state={rows[i] ?? "wait"} />
                  </li>
                ))}
              </ol>
            </div>

            {/* who FORGE signed in as, and what it found */}
            <aside className="hidden border-l border-line-soft bg-paper/60 p-5 lg:block">
              <p className="text-sm font-medium">Signed in as</p>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-white px-3 py-2.5">
                <span className="flex -space-x-2">
                  {PEOPLE.map((p, i) => (
                    <span key={p.name} className="rounded-full ring-2 ring-white"><Avatar name={p.name} tone={i === 2 ? "ink" : "accent"} /></span>
                  ))}
                </span>
                <span className="min-w-0 flex-1 text-[0.8rem] leading-tight">
                  2 parents, 1 tutor
                  <span className="block text-xs text-muted">All made up</span>
                </span>
                {signedIn ? (
                  <Icon name="check" size={16} className="pop-in text-pass-mark" label="Signed in" />
                ) : phase === "signin" ? (
                  <span aria-label="Signing in" className="spin block h-3.5 w-3.5 rounded-full border-2 border-line border-t-accent" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-stone" />
                )}
              </div>

              {(phase === "broke" || phase === "fixing") && (
                <div className="pop-in mt-4 rounded-2xl bg-fail-soft p-4">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-fail"><Icon name="cross" size={15} /> What went wrong</p>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink">
                    Signed in as a parent, FORGE could read 2 private tutor notes, one about another family&rsquo;s child.
                  </p>
                </div>
              )}
              {(phase === "broke" || phase === "fixing") && (
                <div className={`pop-in mt-3 rounded-2xl bg-white p-4 [animation-delay:700ms] ${phase === "fixing" ? "ring-2 ring-accent" : ""}`}>
                  <p className="text-sm font-semibold">Message for Lovable</p>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-muted">{LOVABLE_MESSAGE}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-xs font-medium">
                    <Icon name={phase === "fixing" ? "check" : "copy"} size={13} /> {phase === "fixing" ? "Copied, fixing in Lovable" : "Copy"}
                  </p>
                </div>
              )}
              {phase === "done" && (
                <div className="pop-in mt-4 rounded-2xl bg-pass-soft p-4">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-pass"><Icon name="check" size={15} /> Proof ready</p>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink">Every rule held. Send Brightpath their Passport link.</p>
                </div>
              )}
            </aside>
          </div>
        </figure>
      </div>

      {/* floating notes on the window's lower edge (wide screens) */}
      <div aria-hidden className="pointer-events-none absolute -bottom-6 left-10 hidden lg:block">
        {phase === "signin" && (
          <p className="frost pop-in flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-sm font-medium">
            <Avatar name="Parent A" tone="accent" /> Signing in as Parent A
          </p>
        )}
        {(phase === "broke" || phase === "fixing") && (
          <p className="frost pop-in flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-fail">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-fail text-white"><Icon name="cross" size={13} /></span>
            A parent can read tutor notes
          </p>
        )}
        {phase === "done" && (
          <p className="frost pop-in flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-pass">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-pass-mark text-white"><Icon name="check" size={13} /></span>
            Fixed in Lovable, checked again
          </p>
        )}
      </div>
      </div>

      {/* the client's phone */}
      <div className="relative z-10 mt-8 flex justify-center lg:absolute lg:right-0 lg:top-[14%] lg:mt-0">
        <div className="bob">
          <PhonePassport status={phoneStatus} rows={phoneRows} width={226} className={phase === "done" ? "ring-4 ring-pass-mark/30" : ""} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted lg:mt-14">
        <span>A sample check on Brightpath Tutors, a made-up client app.</span>
        {phase === "done" && !reduced && (
          <button type="button" onClick={() => void play()} className="fade-in inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium text-ink hover:bg-paper-2">
            <Icon name="refresh" size={14} /> Play it again
          </button>
        )}
      </div>
    </div>
  );
}

function Mark({ state }: { state: Row }) {
  if (state === "check") return <span aria-hidden className="spin block h-5 w-5 shrink-0 rounded-full border-2 border-line border-t-accent" />;
  if (state === "held")
    return <span className="pop-in grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pass-mark text-white"><Icon name="check" size={12} /></span>;
  if (state === "broke")
    return <span className="pop-in grid h-5 w-5 shrink-0 place-items-center rounded-full bg-fail text-white"><Icon name="cross" size={12} /></span>;
  return <span aria-hidden className="block h-5 w-5 shrink-0 rounded-full border-2 border-dashed border-line" />;
}

function Word({ state }: { state: Row }) {
  const map = { wait: ["Waiting", "text-muted"], check: ["Checking", "text-rust"], held: ["Held", "text-pass"], broke: ["Broke", "text-fail"] } as const;
  const [w, c] = map[state];
  return <span className={`w-[4.6rem] shrink-0 text-right text-sm font-semibold ${c}`}>{w}</span>;
}
