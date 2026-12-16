"use client";
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { LOVABLE_MESSAGE } from "./content";
import { Face, PassCard } from "./device";
import { useInView, useReducedMotion } from "./hooks";
import { GlowCard, Seal } from "./pieces";
import { Cta, Go } from "./ui";

const FINAL = "proves it.";
const PHRASES: readonly string[] = ["tests it.", "fixes it.", FINAL];
const LAST = PHRASES.length - 1;

/**
 * The end of the headline types itself: tests it, fixes it, proves it.
 * It starts and finishes on "proves it.", so the page reads right before it moves and with motion off.
 */
function Typed({ run }: { run: boolean }) {
  const [i, setI] = useState<number>(LAST);
  const [n, setN] = useState<number>(FINAL.length);
  const [del, setDel] = useState(false);
  const word = PHRASES[i] ?? FINAL;
  const done = !del && n === word.length;

  useEffect(() => {
    if (!run) return;
    let ms: number;
    let next: () => void;
    if (del) {
      ms = 38;
      next = n > 0 ? () => setN(n - 1) : () => { setDel(false); setI((i + 1) % PHRASES.length); };
    } else if (n < word.length) {
      ms = 80;
      next = () => setN(n + 1);
    } else {
      ms = i === LAST ? 3400 : 1500;
      next = () => setDel(true);
    }
    const t = setTimeout(next, ms);
    return () => clearTimeout(t);
  }, [run, del, n, i, word.length]);

  return (
    <span className="typed" data-done={done}>
      {word.slice(0, n)}
      <span className="caret" />
    </span>
  );
}

/* ---------- The strip of scenes ---------- */

/** Each scene is drawn at this size, then scaled to the card. */
const BW = 245;
const BH = 314;

function Scene({ children, bg, className = "", style }: { children: ReactNode; bg?: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: bg, ...style }}>
      {children}
    </div>
  );
}

const SCENES: { key: string; label: string; node: ReactNode }[] = [
  {
    key: "brief",
    label: "The client's brief",
    node: (
      <Scene bg="#f4ede6" className="p-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[13px] font-semibold text-white">B</span>
          <div>
            <p className="text-[13px] font-semibold leading-tight">Brightpath Tutors</p>
            <p className="text-[11px] text-muted">The client&apos;s brief</p>
          </div>
        </div>
        <p className="mt-5 text-[13.5px] leading-[1.55] text-ink/85">
          Parents log in to follow their child. <span className="hl">Parents only ever see their own children</span>, and{" "}
          <span className="hl">never see tutor notes</span>. <span className="hl">Nothing without logging in.</span>
        </p>
        <p className="absolute bottom-5 left-5 text-[11px] text-muted">3 promises found</p>
      </Scene>
    ),
  },
  {
    key: "people",
    label: "Three pretend users",
    node: (
      <GlowCard glow={1} className="grid h-full place-items-center p-5 text-center text-white">
        <div>
          <div className="flex justify-center -space-x-3">
            {["Parent A", "Tutor", "Parent B"].map((n) => (
              <Face key={n} name={n} size={62} ring />
            ))}
          </div>
          <p className="mt-5 text-[17px] font-semibold leading-tight">Tested like
            <br />
            real people</p>
          <p className="mt-2 text-[12px] text-white/85">Two parents and a tutor, all made up</p>
        </div>
      </GlowCard>
    ),
  },
  {
    key: "promises",
    label: "The promises",
    node: (
      <Scene bg="#ffffff" className="border border-line p-5">
        <p className="text-[12px] text-muted">Promises</p>
        <ul className="mt-3 space-y-2.5">
          {["Parents see only their own children", "Tutor notes stay with tutors", "Nothing without signing in"].map((t) => (
            <li key={t} className="flex gap-2.5 rounded-[12px] bg-paper p-2.5 text-[13px] leading-snug">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-white"><Icon name="check" size={10} /></span>
              {t}
            </li>
          ))}
        </ul>
        <span className="absolute bottom-5 left-5 rounded-full bg-ink px-3 py-1.5 text-[11.5px] font-medium text-white">Approved</span>
      </Scene>
    ),
  },
  {
    key: "broke",
    label: "A promise that broke",
    node: (
      <Scene bg="#1c1c1c" className="p-5 text-white">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-fail"><Icon name="cross" size={18} /></span>
        <p className="mt-4 text-[18px] font-semibold leading-[1.2]">Tutor notes are visible to tutors only</p>
        <span className="mt-3 inline-block rounded-full bg-fail-soft px-2.5 py-1 text-[11.5px] font-semibold text-fail">Broke</span>
        <div className="absolute inset-x-5 bottom-5 flex items-center gap-2.5 rounded-[14px] bg-white/[0.07] p-2.5">
          <Face name="Parent A" size={30} />
          <p className="text-[11.5px] leading-snug text-white/80">A parent could read 2 tutor notes</p>
        </div>
      </Scene>
    ),
  },
  {
    key: "fix",
    label: "The fix, ready for Lovable",
    node: (
      <GlowCard glow={6} className="h-full p-5 text-white">
        <p className="text-[12px] text-white/75">The fix, for Lovable</p>
        <p className="mt-3 text-[14.5px] leading-[1.45]">{LOVABLE_MESSAGE}</p>
        <span className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink">
          <Icon name="copy" size={13} /> Copy the fix
        </span>
      </GlowCard>
    ),
  },
  {
    key: "pass",
    label: "The Proof Passport",
    node: (
      <Scene bg="#1c1c1c" className="grid place-items-center p-2.5">
        <PassCard status="current" notch="bg-ink" className="w-full" fields={[{ label: "Tested", value: "16 Dec 2026" }, { label: "Version", value: "1" }]} />
      </Scene>
    ),
  },
  {
    key: "seal",
    label: "The seal",
    node: (
      <GlowCard glow={3} className="grid h-full place-items-center p-5 text-center text-white">
        <div className="grid justify-items-center">
          <Seal size={150} />
          <p className="mt-3 text-[16px] font-semibold">Proof sent</p>
          <p className="text-[12px] text-white/85">16 Dec 2026</p>
        </div>
      </GlowCard>
    ),
  },
  {
    key: "message",
    label: "A message to the client",
    node: (
      <Scene bg="#eef0f3" className="p-5">
        <p className="text-center text-[11px] text-muted">Today 9:41</p>
        <div className="mt-4 flex items-end gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-white">AS</span>
          <p className="rounded-[16px] rounded-bl-[4px] bg-white px-3 py-2.5 text-[13px] leading-snug">Your portal is ready. Here&apos;s the proof.</p>
        </div>
        <div className="ml-9 mt-2 rounded-[14px] bg-accent-strong p-3 text-white">
          <Logo height={9} className="text-white" markClass="text-white" />
          <p className="mt-2 text-[13px] font-semibold leading-tight">Brightpath Tutors</p>
          <p className="text-[11px] text-white/80">Proof Passport · Current</p>
        </div>
        <div className="mt-3 flex justify-end">
          <p className="rounded-[16px] rounded-br-[4px] bg-ink px-3 py-2 text-[13px] text-white">Thank you!</p>
        </div>
      </Scene>
    ),
  },
  {
    key: "update",
    label: "A new version",
    node: (
      <Scene bg="#ffffff" className="border border-line p-5">
        <p className="text-[12px] text-muted">Your app</p>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between rounded-[12px] bg-paper p-3 text-[13px]">
            <span className="font-medium">Version 1</span>
            <span className="inline-flex items-center gap-1.5 text-pass"><Icon name="check" size={13} /> Tested</span>
          </div>
          <div className="flex items-center justify-between rounded-[12px] bg-paper p-3 text-[13px]">
            <span className="font-medium">Version 2</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> Live now</span>
          </div>
        </div>
        <div className="absolute inset-x-5 bottom-5 flex items-center gap-2 rounded-[12px] bg-stale-soft p-3 text-[12.5px] leading-snug">
          <Icon name="refresh" size={15} className="shrink-0" /> The Passport asks for a new check
        </div>
      </Scene>
    ),
  },
];

const N = SCENES.length;
const START = 5; // the Passport sits in the middle first

const Card = memo(function Card({ d, k, node }: { d: number; k: number; node: ReactNode }) {
  const a = Math.abs(d);
  const scale = d === 0 ? 1.06 : a === 1 ? 1 : 0.94;
  const rot = a >= 2 ? (d > 0 ? -9 : 9) : 0;
  // A card that wraps from the far left to the far right jumps there unseen.
  const wrapping = d === Math.floor((N - 1) / 2);
  return (
    <div
      className="absolute left-1/2 top-0 h-[calc(var(--cw)*1.28)] w-[var(--cw)] overflow-hidden rounded-[20px] sm:rounded-[24px]"
      style={{
        marginLeft: "calc(var(--cw) / -2)",
        transform: `translateX(calc(var(--cw) * ${(d * 1.07).toFixed(2)})) rotateY(${rot}deg) scale(${scale})`,
        transition: wrapping ? "none" : "transform 1000ms cubic-bezier(0.16,1,0.3,1)",
        zIndex: 10 - a,
      }}
    >
      <div style={{ width: BW, height: BH, transform: `scale(${k})`, transformOrigin: "0 0" }}>{node}</div>
    </div>
  );
});

/** A slow carousel of moments from the product, the middle card a little larger. */
function Strip({ run }: { run: boolean }) {
  const [index, setIndex] = useState(START);
  const [k, setK] = useState(1);
  const [hold, setHold] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Scale the drawn scenes to the card's real width.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const w = el.querySelector<HTMLElement>("[data-card]")?.offsetWidth ?? 0;
      if (w > 0) setK(w / BW);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!run || hold) return;
    const t = setInterval(() => setIndex((x) => x + 1), 3000);
    return () => clearInterval(t);
  }, [run, hold]);

  return (
    <div
      ref={box}
      aria-hidden
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
      onPointerLeave={() => setHold(false)}
      className="mask-x relative mx-auto mt-12 h-[calc(var(--cw)*1.38)] w-full overflow-hidden [--cw:41.6vw] [perspective:1600px] sm:mt-14 sm:[--cw:26vw] lg:[--cw:17vw]"
    >
      {/* an invisible card that tells the scenes how big they are */}
      <span data-card className="pointer-events-none invisible absolute h-px w-[var(--cw)]" />
      <div className="absolute inset-x-0 top-[calc(var(--cw)*0.05)] h-full">
        {SCENES.map((s, i) => {
          let d = (((i - index) % N) + N) % N;
          if (d > (N - 1) / 2) d -= N;
          return <Card key={s.key} d={d} k={k} node={s.node} />;
        })}
      </div>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref);
  const reduced = useReducedMotion();
  // Let the opening reveal finish before anything moves.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1900);
    return () => clearTimeout(t);
  }, []);
  const run = on && ready && !reduced;

  return (
    <section ref={ref} id="home" aria-labelledby="hero-title" className="relative pb-14 pt-[120px] sm:pb-20 sm:pt-[150px]">
      <h1 id="hero-title" className="headline after-intro px-4 text-center text-[3.25rem] leading-[1.04] sm:text-[4.6rem] md:text-[5.4rem] lg:text-[6.4rem]">
        <span className="sr-only">AI builds it. FORGE proves it.</span>
        <span aria-hidden className="block">AI builds it.</span>
        {/* On phones the typed word gets its own line, so the headline never changes height as it types. */}
        <span aria-hidden className="block">
          FORGE <br className="sm:hidden" />
          <Typed run={run} />
        </span>
      </h1>

      <div className="after-intro" style={{ ["--d" as string]: "120ms" }}>
        <Strip run={run} />
        <p className="sr-only">Moments from FORGE: {SCENES.map((s) => s.label).join(", ")}.</p>
      </div>

      <div className="after-intro px-6 text-center" style={{ ["--d" as string]: "240ms" }}>
        <p className="mx-auto mt-10 max-w-[29rem] text-[1.05rem] leading-relaxed text-muted sm:mt-12 sm:text-[1.1rem]">
          Check that your client&apos;s app keeps its promises. Send proof they can open on their phone.
        </p>
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-6">
          <Cta href="/demo/tour">Start the guided demo</Cta>
          <Go href="#how">How it works</Go>
        </div>
      </div>
    </section>
  );
}

