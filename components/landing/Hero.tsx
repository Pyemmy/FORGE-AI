"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { FAILING, LOVABLE_MESSAGE, RULES } from "./content";
import { Face, IPhone, PassView, RowMark, Scribble, type PassRowState, type PassStatus } from "./device";
import { Seal } from "./pieces";
import { useInView, useReducedMotion } from "./hooks";

/* ---------- The story the hero plays ---------- */

const CHAPTERS = [
  { id: "check", label: "Check", ms: 4300, caption: "FORGE signs in as pretend users and checks every promise on the live app." },
  { id: "break", label: "Break", ms: 4300, caption: "Signed in as a parent, it could read tutor notes. FORGE writes the fix for Lovable." },
  { id: "fix", label: "Fix", ms: 3900, caption: "You paste the fix into Lovable, and FORGE checks that promise again." },
  { id: "prove", label: "Prove", ms: 5000, caption: "Every promise held. Your client gets a Proof Passport on their phone." },
  { id: "update", label: "Update", ms: 4600, caption: "You ship an update. The Passport notices, and says so." },
] as const;
type Chapter = (typeof CHAPTERS)[number]["id"];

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
        sent: t > 600,
        newVersion: false,
      };
    case "prove":
      return { run: all("held"), status: "current", phone: all("held"), sent: true, newVersion: false };
    case "update":
      return { run: t < 1400 ? all("held") : all("pending"), status: t < 1400 ? "current" : "out_of_date", phone: all("held"), sent: true, newVersion: t >= 900 };
  }
}

function useStory(active: boolean, reduced: boolean) {
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const [loop, setLoop] = useState(0);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!active || reduced) return;
    const id = setInterval(() => setT((old) => old + 120), 120);
    return () => clearInterval(id);
  }, [active, reduced]);
  useEffect(() => {
    if (t < (CHAPTERS[i]?.ms ?? 4000)) return;
    const n = (i + 1) % CHAPTERS.length;
    if (n === 0) setLoop((l) => l + 1);
    setI(n);
    setT(0);
  }, [t, i]);
  const jump = (n: number) => {
    setTouched(true);
    setI(n);
    setT(0);
    setLoop((l) => l + 1);
  };
  // With reduced motion, nothing plays: rest on the proof, and show each moment complete.
  return { index: reduced && !touched ? 3 : i, t: reduced ? 99999 : t, loop, jump };
}

/* ---------- The hero ---------- */

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref);
  const { index, t, loop, jump } = useStory(inView, reduced);
  const chapter = CHAPTERS[index] ?? CHAPTERS[0];
  const f = frameAt(chapter.id, t);
  const proved = chapter.id === "prove" || chapter.id === "update";

  // Pointer depth, written to CSS variables so moving the mouse doesn't re-render the scene.
  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    ref.current.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    ref.current.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  };

  return (
    <section
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      aria-labelledby="hero-title"
      className="relative isolate overflow-clip px-4 pb-6 pt-28 text-center sm:px-8 sm:pt-36"
      style={{ "--px": 0, "--py": 0, "--mx": "50%", "--my": "30%" } as CSSProperties}
    >
      <ForgeGradient />

      <div className="relative mx-auto max-w-[1000px]">
        <Link
          href="/demo/tour"
          className="rise-in group inline-flex min-h-10 items-center gap-2.5 rounded-full bg-white/85 py-1 pl-4 pr-1.5 text-sm text-ink shadow-[0_10px_24px_-14px_rgba(120,45,18,0.6)] backdrop-blur hover:bg-white"
        >
          Watch a rule break and get fixed
          <span className="nub h-7 w-7 bg-accent-strong text-white"><Icon name="arrow" size={14} /></span>
        </Link>

        <h1 id="hero-title" className="headline mt-7 text-[3.1rem] leading-[0.98] sm:text-[4.8rem] lg:text-[5.7rem]">
          <span className="word-up inline-block [animation-delay:80ms]">AI builds it.</span>
          <br />
          <span className="word-up inline-block [animation-delay:240ms]">
            FORGE <span className="text-accent-strong">proves</span> it.
          </span>
        </h1>

        <p className="rise-in mx-auto mt-6 max-w-[36rem] text-lg text-ink/80 [animation-delay:420ms] sm:text-xl">
          FORGE checks that the app you built for a client keeps their rules, explains anything that breaks, and gives them proof they can open on their phone.
        </p>

        <div className="rise-in mt-8 flex flex-wrap items-center justify-center gap-3 [animation-delay:560ms]">
          <a href="#how" className="pill-btn border border-white/60 bg-white/55 text-ink backdrop-blur hover:bg-white/80">How it works</a>
          <Link href="/demo/tour" className="pill-btn pill-accent group">
            Start the guided demo
            <span className="nub bg-white/20"><Icon name="arrow" size={15} /></span>
          </Link>
        </div>
        <p className="rise-in mt-4 text-sm text-ink/70 [animation-delay:640ms]">About three minutes. Nothing to sign up for.</p>
      </div>

      {/* the stage */}
      <div className="rise-in relative mx-auto mt-12 max-w-[1180px] [animation-delay:700ms] sm:mt-14">
        <div className="relative mx-auto flex justify-center">
          {/* the proof pulse */}
          {proved && !reduced && (
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] -z-10 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2">
              <span className="ripple absolute inset-0 rounded-full border-2 border-white/70" />
              <span className="ripple absolute inset-0 rounded-full border-2 border-white/60 [animation-delay:1.6s]" />
            </div>
          )}

          {/* the run, on the left */}
          <Depth d={26} className="absolute left-0 top-10 hidden w-[21rem] -rotate-2 lg:block xl:left-6 xl:w-[22.5rem]">
            <RunCard chapter={chapter.id} rows={f.run} />
          </Depth>

          {/* a scribbled note */}
          <Depth d={14} className="absolute left-[calc(50%-22rem)] top-[27rem] hidden text-left text-ink lg:block xl:left-[calc(50%-24rem)]">
            <p className="hand -rotate-6 text-[1.9rem] text-ink/85">your client&rsquo;s phone</p>
            <Scribble dir="right" width={96} className="ml-24 mt-1 rotate-[8deg] text-ink/70" delay={900} />
          </Depth>

          {/* the phone */}
          <div className="relative" style={{ transform: "perspective(1400px) rotateY(calc(var(--px) * 9deg)) rotateX(calc(var(--py) * -7deg))", transition: "transform 500ms var(--ease-out)" }}>
            <IPhone width={296} finish="silver" label="The client's phone, showing their Proof Passport" className="hidden sm:block">
              <PassView status={f.status} rows={RULES.map((text, i) => ({ text, state: f.phone[i] ?? "pending" }))} stampKey={proved ? loop : undefined} />
            </IPhone>
            <IPhone width={252} finish="silver" label="The client's phone, showing their Proof Passport" className="sm:hidden">
              <PassView status={f.status} rows={RULES.map((text, i) => ({ text, state: f.phone[i] ?? "pending" }))} stampKey={proved ? loop : undefined} />
            </IPhone>

            {/* the big seal lands when the proof is issued */}
            <div aria-hidden className="pointer-events-none absolute -right-14 -top-8 sm:-right-24 sm:-top-10">
              {proved && (
                <div key={loop} className={reduced ? "" : "stamp"}>
                  <div className="bob origin-center scale-[0.62] sm:scale-100">
                    <Seal size={150} muted={f.status !== "current"} spin={false} />
                  </div>
                </div>
              )}
            </div>

            {/* phones: one chip says what just happened */}
            <div className="pointer-events-none absolute -left-3 top-[44%] lg:hidden">
              <StoryChip chapter={chapter.id} f={f} />
            </div>
          </div>

          {/* what happens next, on the right */}
          <Depth d={34} className="absolute right-0 top-24 hidden w-[20rem] rotate-2 text-left lg:block xl:right-6 xl:w-[21rem]">
            <div key={chapter.id} className="pop-in">
              <SideCard chapter={chapter.id} f={f} />
            </div>
          </Depth>
        </div>

        {/* chapters: the visitor can jump to any moment */}
        <div className="mx-auto mt-10 max-w-[34rem]">
          <div role="tablist" aria-label="The story" className="grid grid-cols-5 gap-1 rounded-full border border-line-soft bg-white p-1 shadow-[0_10px_30px_-20px_rgba(17,18,20,0.35)]">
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
                  {on && !reduced && (
                    <span aria-hidden className="absolute inset-x-3 bottom-1 h-[2px] overflow-hidden rounded-full bg-white/20">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (t / c.ms) * 100)}%` }} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p key={chapter.id} aria-live="polite" className="fade-in mx-auto mt-4 min-h-[3rem] max-w-[30rem] text-[0.98rem] text-muted">
            {chapter.caption}
          </p>
        </div>
      </div>
    </section>
  );
}

/** The forge light: lighter where the words sit, hotter at the edges, with a slow grille of stripes. */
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
      <div className="stripes drift absolute inset-0 opacity-60" />
      {/* light where the headline sits, so the words stay crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(58%_42%_at_50%_24%,rgba(255,243,237,0.92)_0%,rgba(255,243,237,0.55)_45%,rgba(255,243,237,0)_80%)]" />
      {/* a soft light that follows the pointer */}
      <div className="absolute inset-0 transition-[background] duration-300" style={{ background: "radial-gradient(22rem 22rem at var(--mx) var(--my), rgba(255,255,255,0.28), rgba(255,255,255,0) 70%)" }} />
      <div className="grain absolute inset-0" />
    </div>
  );
}

/** Moves with the pointer, by `d` pixels at the edge of the hero. */
function Depth({ d, className = "", children }: { d: number; className?: string; children: ReactNode }) {
  return (
    <div className={className} style={{ translate: `calc(var(--px) * ${d}px) calc(var(--py) * ${d}px)`, transition: "translate 500ms var(--ease-out)" }}>
      {children}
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
    <div className="frost rounded-[26px] p-5 text-left">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.8rem] font-medium text-muted">Brightpath Tutors</p>
        <p className="rounded-full bg-paper-2 px-2.5 py-0.5 text-[0.72rem] font-medium text-ink/75">Live app</p>
      </div>
      <p key={head} className="headline fade-in mt-1.5 text-[1.55rem]">{head}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper-2">
        <div className={`h-full rounded-full transition-[width,background-color] duration-500 ${broke ? "bg-fail" : done === rows.length ? "bg-pass-mark" : "bg-accent"}`} style={{ width: `${(done / rows.length) * 100}%` }} />
      </div>
      <ul className="mt-3 grid gap-0.5">
        {rows.map((s, i) => (
          <li key={i} className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[0.86rem] transition-colors duration-300 ${s === "broke" ? "bg-fail-soft" : ""} ${s === "pending" ? "text-ink/45" : ""}`}>
            <RowMark state={s} size={17} />
            <span className="min-w-0 flex-1 truncate">{SHORT[i]}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-2.5 border-t border-line-soft pt-3">
        <span className="flex -space-x-2">
          <Face name="Parent A" size={28} ring />
          <Face name="Parent B" size={28} ring />
          <Face name="Tutor" size={28} ring />
        </span>
        <span className="text-[0.8rem] text-muted">3 pretend users, signed in</span>
      </div>
    </div>
  );
}

function SideCard({ chapter, f }: { chapter: Chapter; f: Frame }) {
  if (chapter === "check")
    return (
      <div className="frost rounded-[24px] p-4">
        <p className="text-[0.8rem] font-medium text-muted">Signed in as</p>
        <ul className="mt-2.5 grid gap-2">
          {(["Parent A", "Parent B", "Tutor"] as const).map((n, i) => (
            <li key={n} className="rise-in flex items-center gap-3 rounded-2xl bg-white px-3 py-2" style={{ animationDelay: `${i * 160}ms` }}>
              <Face name={n} size={34} />
              <span className="flex-1 text-[0.9rem] font-medium leading-tight">
                {n}
                <span className="block text-[0.75rem] font-normal text-muted">Made-up test person</span>
              </span>
              <Icon name="check" size={16} className="text-pass" />
            </li>
          ))}
        </ul>
      </div>
    );
  if (chapter === "break" || chapter === "fix")
    return (
      <div className="relative isolate overflow-hidden rounded-[24px] bg-ink p-5 text-paper shadow-[0_30px_60px_-30px_rgba(17,18,20,0.7)]">
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 opacity-50 [mask-image:radial-gradient(80%_90%_at_50%_100%,#000_10%,transparent_75%)]">
          <div className="stripes-warm drift h-full w-full" />
        </div>
        <p className="flex items-center gap-2 text-[0.8rem] text-board-muted">
          <Icon name="spark" size={14} className="text-board-accent" /> Message for Lovable
        </p>
        <p className="mt-2 text-[0.92rem] leading-relaxed text-white">{LOVABLE_MESSAGE}</p>
        <p key={String(f.sent)} className={`pop-in mt-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] font-semibold ${f.sent ? "bg-board-pass text-ink" : "bg-white text-ink"}`}>
          <Icon name={f.sent ? "check" : "copy"} size={13} /> {f.sent ? "Pasted into Lovable" : "Copy"}
        </p>
      </div>
    );
  if (chapter === "prove")
    return (
      <div className="frost rounded-[24px] p-4">
        <p className="text-[0.8rem] font-medium text-muted">To Brightpath Tutors</p>
        <div className="mt-2.5 flex items-end gap-2.5">
          <Face name="Parent A" size={30} />
          <p className="rise-in rounded-[18px] rounded-bl-md bg-white px-3.5 py-2.5 text-[0.9rem] leading-snug">
            Your portal is ready. Here&rsquo;s the proof it keeps your rules.
            <span className="mt-2 flex items-center gap-1.5 rounded-xl bg-paper px-2.5 py-2 text-[0.78rem] font-medium">
              <Icon name="link" size={13} className="text-accent" /> Proof Passport, Current
            </span>
          </p>
        </div>
        <p className="mt-2 pl-10 text-[0.72rem] text-muted">Sent by Ade Studio, 16 Dec</p>
      </div>
    );
  return (
    <div className="frost rounded-[24px] p-4">
      <p className="text-[0.8rem] font-medium text-muted">Versions</p>
      <ol className="mt-2.5 grid gap-2">
        <li className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 text-[0.88rem]">
          <span className="w-12 shrink-0 text-[0.75rem] text-muted">16 Dec</span>
          <span className="flex-1">Proof issued</span>
          <span className="rounded-full bg-pass-soft px-2 py-0.5 text-[0.72rem] font-semibold text-pass">Tested</span>
        </li>
        {f.newVersion && (
          <li className="toast-in flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 text-[0.88rem]">
            <span className="w-12 shrink-0 text-[0.75rem] text-muted">30 Dec</span>
            <span className="flex-1">New version live</span>
            <span className="rounded-full bg-stale-soft px-2 py-0.5 text-[0.72rem] font-semibold text-ink">Not tested</span>
          </li>
        )}
      </ol>
    </div>
  );
}

function StoryChip({ chapter, f }: { chapter: Chapter; f: Frame }) {
  const chip =
    chapter === "check" ? { t: "3 pretend users signed in", i: "user" as const, c: "text-ink" }
    : chapter === "break" ? { t: "A promise broke", i: "cross" as const, c: "text-fail" }
    : chapter === "fix" ? { t: f.sent ? "Fix pasted into Lovable" : "Message for Lovable", i: "spark" as const, c: "text-rust" }
    : chapter === "prove" ? { t: "Proof sent to the client", i: "check" as const, c: "text-pass" }
    : { t: f.newVersion ? "New version went live" : "Proof issued", i: "refresh" as const, c: "text-ink" };
  return (
    <p key={chip.t} className="toast-in frost flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold">
      <Icon name={chip.i} size={14} className={chip.c} /> {chip.t}
    </p>
  );
}
