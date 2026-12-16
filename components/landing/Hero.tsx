"use client";
import Link from "next/link";
import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/marks";
import { FAILING, LOVABLE_MESSAGE, RULES } from "./content";
import { Face, IPhone, PassView, RowMark, Scribble, type PassRowState, type PassStatus } from "./device";
import { Seal } from "./pieces";
import { useInView, useReducedMotion } from "./hooks";

/* ---------- The story the hero plays ---------- */

const CHAPTERS = [
  { id: "check", label: "Test", ms: 4300, caption: "FORGE tests every promise, like a real user." },
  { id: "break", label: "Break", ms: 4300, caption: "One promise broke. FORGE shows how to fix it." },
  { id: "fix", label: "Fix", ms: 3900, caption: "You fix it. FORGE checks again." },
  { id: "prove", label: "Prove", ms: 5000, caption: "All good. Your client gets proof on their phone." },
  { id: "update", label: "Update", ms: 4600, caption: "You update the app. The proof asks for a new check." },
] as const;
type Chapter = (typeof CHAPTERS)[number]["id"];

/** The moments inside each chapter when something on screen changes. Nothing renders in between. */
const BEATS: Record<Chapter, number[]> = {
  check: RULES.flatMap((_, i) => [300 + i * 560, 680 + i * 560]),
  break: [],
  fix: [600, 1500, 2300],
  prove: [],
  update: [900, 1400],
};

type Frame = {
  run: PassRowState[];
  status: PassStatus;
  phone: PassRowState[];
  sent: boolean;
  newVersion: boolean;
};

/** Everything on screen, worked out from the chapter and the time spent in it. */
function frameAt(ch: Chapter, t: number): Frame {
  const all = (s: PassRowState) => RULES.map(() => s);
  switch (ch) {
    case "check":
      return {
        run: RULES.map((_, i) => {
          const s = 300 + i * 560;
          return t < s ? "pending" : t < s + 380 ? "checking" : i === FAILING ? "broke" : "held";
        }),
        status: "checking",
        phone: all("pending"),
        sent: false,
        newVersion: false,
      };
    case "break":
      return { run: RULES.map((_, i) => (i === FAILING ? "broke" : "held")), status: "waiting", phone: all("pending"), sent: false, newVersion: false };
    case "fix":
      return {
        run: RULES.map((_, i) => (i !== FAILING ? "held" : t < 1500 ? "broke" : t < 2300 ? "checking" : "held")),
        status: t < 2300 ? "checking" : "waiting",
        phone: all("pending"),
        sent: t >= 600,
        newVersion: false,
      };
    case "prove":
      return { run: all("held"), status: "current", phone: all("held"), sent: true, newVersion: false };
    case "update":
      return { run: t < 1400 ? all("held") : all("pending"), status: t < 1400 ? "current" : "out_of_date", phone: all("held"), sent: true, newVersion: t >= 900 };
  }
}

/**
 * Plays the chapters with a few timers per chapter (one per beat), instead of a clock that
 * re-renders the hero many times a second. Leaving the screen pauses it; coming back restarts the chapter.
 */
function useStory(active: boolean, reduced: boolean) {
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const [loop, setLoop] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!active || reduced) return;
    const ch = CHAPTERS[i] ?? CHAPTERS[0];
    const ids = BEATS[ch.id].map((b) => window.setTimeout(() => setT(b), b));
    ids.push(
      window.setTimeout(() => {
        const next = (i + 1) % CHAPTERS.length;
        if (next === 0) setLoop((l) => l + 1);
        setT(0);
        setI(next);
      }, ch.ms),
    );
    return () => {
      ids.forEach((id) => window.clearTimeout(id));
      setT(0);
    };
  }, [active, reduced, i, loop]);

  const jump = (n: number) => {
    setTouched(true);
    setT(0);
    setI(n);
    setLoop((l) => l + 1);
  };
  // With reduced motion, nothing plays: rest on the proof, and show each moment complete.
  return { index: reduced && !touched ? 3 : i, t: reduced ? 99999 : t, loop, jump, playing: active && !reduced };
}

/* ---------- The hero ---------- */

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref);
  const { index, t, loop, jump, playing } = useStory(inView, reduced);
  const chapter = CHAPTERS[index] ?? CHAPTERS[0];
  const f = frameAt(chapter.id, t);
  const proved = chapter.id === "prove" || chapter.id === "update";

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative isolate overflow-clip px-5 pb-8 pt-32 text-center sm:px-8 sm:pt-44">
      <ForgeGradient />

      <div className="relative mx-auto max-w-[1000px]">
        <h1 id="hero-title" className="headline text-[3.1rem] leading-[0.98] sm:text-[4.8rem] lg:text-[5.7rem]">
          <span className="word-up inline-block [animation-delay:80ms]">AI builds it.</span>
          <br />
          <span className="word-up inline-block [animation-delay:240ms]">FORGE proves it.</span>
        </h1>

        <p className="rise-in mx-auto mt-7 max-w-[30rem] text-lg text-ink/80 [animation-delay:420ms] sm:text-xl">
          Check that your client&rsquo;s app keeps its promises. Fix what breaks. Send proof they can open on their phone.
        </p>

        <div className="rise-in mt-10 flex flex-wrap items-center justify-center gap-3 [animation-delay:560ms]">
          <Link href="/demo/tour" className="pill-btn pill-accent group">
            Start the guided demo
            <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
          </Link>
          <a href="#how" className="pill-btn border border-white/70 bg-white/60 text-ink hover:bg-white">How it works</a>
        </div>
        <p className="rise-in mt-5 text-sm text-ink/70 [animation-delay:640ms]">About three minutes. No sign-up.</p>
      </div>

      {/* the stage */}
      <div className="rise-in relative mx-auto mt-16 max-w-[1180px] [animation-delay:700ms] sm:mt-20">
        <div className="relative mx-auto flex justify-center">
          {/* the run, on the left */}
          <div className="absolute left-0 top-12 hidden w-[20rem] -rotate-2 lg:block xl:left-8">
            <RunCard chapter={chapter.id} rows={f.run} />
          </div>

          {/* a scribbled note */}
          <div aria-hidden className="absolute left-[calc(50%-22rem)] top-[28rem] hidden text-left lg:block xl:left-[calc(50%-23.5rem)]">
            <p className="hand -rotate-6 text-[1.9rem] text-ink/80">your client&rsquo;s phone</p>
            <Scribble dir="right" width={96} className="ml-24 mt-1 rotate-[8deg] text-ink/60" delay={900} />
          </div>

          {/* the phone: one phone, sized by the screen */}
          <div className="relative">
            <Phone status={f.status} phone={f.phone} stampKey={proved ? loop : undefined} />

            {/* the seal lands when the proof is issued */}
            <div aria-hidden className="pointer-events-none absolute -right-12 -top-6 sm:-right-20 sm:-top-8">
              {proved && (
                <div key={loop} className={reduced ? "" : "stamp"}>
                  <div className="origin-center scale-[0.6] sm:scale-100">
                    <Seal size={132} muted={f.status !== "current"} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* what happens next, on the right */}
          <div className="absolute right-0 top-28 hidden w-[19rem] rotate-2 text-left lg:block xl:right-8">
            <div key={chapter.id} className="pop-in">
              <SideCard chapter={chapter.id} f={f} />
            </div>
          </div>
        </div>

        {/* chapters: the visitor can jump to any moment */}
        <div className="mx-auto mt-12 max-w-[32rem]">
          <div role="tablist" aria-label="The story" className="grid grid-cols-5 gap-1 rounded-full border border-line bg-white p-1">
            {CHAPTERS.map((c, i) => {
              const on = i === index;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => jump(i)}
                  className={`relative min-h-11 overflow-hidden rounded-full text-sm font-medium transition-colors duration-300 ${on ? "bg-ink text-white" : "text-ink/70 hover:bg-paper hover:text-ink"}`}
                >
                  {c.label}
                  {on && playing && (
                    <span aria-hidden className="absolute inset-x-3 bottom-1 h-[2px] overflow-hidden rounded-full bg-white/20">
                      <span key={`${i}-${loop}`} className="grow block h-full rounded-full bg-accent" style={{ "--d": `${c.ms}ms` } as CSSProperties} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p key={chapter.id} aria-live="polite" className="fade-in mx-auto mt-5 min-h-[1.5rem] text-[1rem] text-muted">
            {chapter.caption}
          </p>
        </div>
      </div>
    </section>
  );
}

/** The phone only re-renders when what it shows changes. */
const Phone = memo(function Phone({ status, phone, stampKey }: { status: PassStatus; phone: PassRowState[]; stampKey?: number }) {
  return (
    <IPhone finish="silver" label="The client's phone, showing their Proof Passport" className="[--w:252] sm:[--w:296]">
      <PassView status={status} rows={RULES.map((text, i) => ({ text, state: phone[i] ?? "pending" }))} stampKey={stampKey} />
    </IPhone>
  );
}, (a, b) => a.status === b.status && a.stampKey === b.stampKey && a.phone.join() === b.phone.join());

/** The forge light, painted once: lighter where the words sit, hotter at the edges, with still stripes. */
function ForgeGradient() {
  return (
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[calc(100%-19rem)] overflow-hidden rounded-b-[36px] bg-[#e9a48a] sm:h-[calc(100%-17rem)] sm:rounded-b-[56px]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 0% 10%, #d85a30 0%, rgba(216,90,48,0) 70%), radial-gradient(50% 50% at 100% 30%, #a8421f 0%, rgba(168,66,31,0) 70%), radial-gradient(60% 50% at 30% 100%, #e18363 0%, rgba(225,131,99,0) 70%), radial-gradient(50% 45% at 100% 100%, #f5d5cb 0%, rgba(245,213,203,0) 70%)",
        }}
      />
      <div className="stripes absolute inset-0 opacity-60" />
      {/* light where the headline sits, so the words stay crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(58%_42%_at_50%_24%,rgba(255,243,237,0.92)_0%,rgba(255,243,237,0.55)_45%,rgba(255,243,237,0)_80%)]" />
    </div>
  );
}

const SHORT = ["Signed out, nobody sees children", "Parents see only their own children", "Tutor notes stay with tutors", "Signed out, nobody reads notes", "Parents can't open other profiles", "Signed out, nobody reads profiles"];

function RunCard({ chapter, rows }: { chapter: Chapter; rows: PassRowState[] }) {
  const done = rows.filter((r) => r === "held" || r === "broke").length;
  const broke = rows.some((r) => r === "broke");
  const head =
    chapter === "update" && rows.every((r) => r === "pending") ? "New version found"
    : broke && done === rows.length ? "1 promise broke"
    : done === rows.length ? `All ${rows.length} promises held`
    : chapter === "fix" ? "Checking the fix"
    : `Checking ${Math.min(done + 1, rows.length)} of ${rows.length}`;
  return (
    <div className="rounded-[26px] border border-line-soft bg-white p-5 text-left">
      <p className="text-[0.8rem] font-medium text-muted">Brightpath Tutors</p>
      <p key={head} className="headline fade-in mt-1 text-[1.5rem]">{head}</p>
      <ul className="mt-4 grid gap-0.5">
        {rows.map((s, i) => (
          <li key={i} className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[0.86rem] transition-colors duration-300 ${s === "broke" ? "bg-fail-soft" : ""} ${s === "pending" ? "text-ink/45" : ""}`}>
            <RowMark state={s} size={17} />
            <span className="min-w-0 flex-1 truncate">{SHORT[i]}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-2.5 border-t border-line-soft pt-4">
        <span className="flex -space-x-2">
          <Face name="Parent A" size={28} ring />
          <Face name="Parent B" size={28} ring />
          <Face name="Tutor" size={28} ring />
        </span>
        <span className="text-[0.8rem] text-muted">Tested as 3 pretend users</span>
      </div>
    </div>
  );
}

function SideCard({ chapter, f }: { chapter: Chapter; f: Frame }) {
  if (chapter === "check")
    return (
      <div className="rounded-[24px] border border-line-soft bg-white p-4">
        <p className="px-1 text-[0.8rem] font-medium text-muted">Signed in as</p>
        <ul className="mt-2 grid gap-1">
          {(
            [
              ["Parent A", "Parent"],
              ["Parent B", "Parent"],
              ["Tutor", "Tutor"],
            ] as const
          ).map(([n, role], i) => (
            <li key={n} className="rise-in flex items-center gap-3 rounded-2xl px-1 py-1.5" style={{ animationDelay: `${i * 160}ms` }}>
              <Face name={n} size={34} />
              <span className="flex-1 text-[0.92rem] font-medium leading-tight">
                {n}
                <span className="block text-[0.76rem] font-normal text-muted">{role}</span>
              </span>
              <Icon name="check" size={16} className="text-pass" />
            </li>
          ))}
        </ul>
      </div>
    );
  if (chapter === "break" || chapter === "fix")
    return (
      <div className="rounded-[24px] bg-ink p-5 text-paper">
        <p className="text-[0.8rem] text-board-muted">The fix, ready for Lovable</p>
        <p className="mt-2 text-[0.94rem] leading-relaxed text-white">{LOVABLE_MESSAGE}</p>
        <p key={String(f.sent)} className={`pop-in mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] font-semibold ${f.sent ? "bg-board-pass text-ink" : "bg-white text-ink"}`}>
          <Icon name={f.sent ? "check" : "copy"} size={13} /> {f.sent ? "Pasted into Lovable" : "Copy"}
        </p>
      </div>
    );
  if (chapter === "prove")
    return (
      <div className="flex items-end gap-2.5">
        <Face name="Parent A" size={34} />
        <p className="rise-in rounded-[20px] rounded-bl-md border border-line-soft bg-white px-4 py-3 text-[0.94rem] leading-snug">
          Your portal is ready. Here&rsquo;s the proof.
          <span className="mt-2 flex items-center gap-1.5 text-[0.8rem] font-medium text-accent-strong">
            <Icon name="link" size={13} /> Proof Passport
          </span>
        </p>
      </div>
    );
  return (
    <div className="rounded-[24px] border border-line-soft bg-white p-5">
      <p className="text-[0.8rem] font-medium text-muted">Your app</p>
      <ol className="mt-3 grid gap-3 text-[0.92rem]">
        <li className="flex items-center gap-3">
          <span aria-hidden className="h-2 w-2 rounded-full bg-pass-mark" />
          <span className="flex-1">Version 1 tested</span>
          <span className="text-[0.78rem] text-muted">16 Dec</span>
        </li>
        {f.newVersion && (
          <li className="toast-in flex items-center gap-3">
            <span aria-hidden className="h-2 w-2 rounded-full bg-stale" />
            <span className="flex-1">Version 2 is live</span>
            <span className="text-[0.78rem] text-muted">30 Dec</span>
          </li>
        )}
      </ol>
    </div>
  );
}
