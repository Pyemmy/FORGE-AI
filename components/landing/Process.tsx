"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { Face, PassCard } from "./device";
import { useReducedMotion, useScrollFrame } from "./hooks";
import { Seal } from "./pieces";
import { Cta, Go, Label, SectionHead } from "./ui";

/* ---------- The cord ---------- */

type Pt = [number, number];

/** A smooth path through points, leaving and arriving at each one straight down. */
function through(points: Pt[]): string {
  const [first, ...rest] = points;
  if (!first) return "";
  let d = `M ${first[0]} ${first[1]}`;
  let prev = first;
  for (const p of rest) {
    const dy = (p[1] - prev[1]) / 2;
    d += ` C ${prev[0]} ${prev[1] + dy} ${p[0]} ${p[1] - dy} ${p[0]} ${p[1]}`;
    prev = p;
  }
  return d;
}

/**
 * Turns "how far down the drawing" into "how far along the path", so the cord's tip sits exactly
 * at the reading line. The paths only ever head downwards, so this is a simple lookup.
 */
function lengthAt(path: SVGPathElement | null) {
  if (!path) return (y: number) => y;
  const total = path.getTotalLength();
  const steps = 240;
  const ys: number[] = [];
  for (let i = 0; i <= steps; i++) ys.push(path.getPointAtLength((i / steps) * total).y);
  const y0 = ys[0] ?? 0;
  const y1 = ys[steps] ?? 1000;
  return (f: number) => {
    const target = y0 + f * (y1 - y0);
    let i = 0;
    while (i < steps && (ys[i + 1] ?? Infinity) < target) i++;
    const a = ys[i] ?? 0;
    const b = ys[i + 1] ?? a;
    const t = b > a ? (target - a) / (b - a) : 0;
    return Math.min(1, Math.max(0, (i + t) / steps));
  };
}

/** A cord drawn as the page scrolls. One path for wide screens, one for phones. */
function Cord({ wide, phone, onReach }: { wide: string; phone: string; onReach?: (y: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const maps = useRef<((f: number) => number)[]>([]);
  const reduced = useReducedMotion();
  const reach = useRef(onReach);
  useEffect(() => {
    reach.current = onReach;
  });

  useEffect(() => {
    maps.current = paths.current.map((p) => lengthAt(p));
  }, []);

  useScrollFrame(box, "tip", (f) => {
    const y = reduced ? 1 : f;
    paths.current.forEach((p, i) => {
      if (!p) return;
      const along = maps.current[i]?.(y) ?? y;
      p.style.strokeDashoffset = String(1 - along);
    });
    reach.current?.(y);
  });

  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0">
      {[wide, phone].map((d, i) => (
        <svg key={i} viewBox="0 0 1000 1000" preserveAspectRatio="none" className={`absolute inset-0 h-full w-full overflow-visible ${i === 0 ? "hidden md:block" : "md:hidden"}`}>
          <path d={d} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          <path
            ref={(el) => {
              paths.current[i] = el;
            }}
            d={d}
            fill="none"
            stroke="var(--color-glow)"
            strokeWidth={5}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            style={{ strokeDashoffset: reduced ? 0 : 1 }}
          />
        </svg>
      ))}
    </div>
  );
}

/* ---------- How it works ---------- */

type Step = { title: string; text: string; icon: ReactNode; wide: Pt; phone: Pt };

const Tile = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`grid h-16 w-16 place-items-center rounded-[18px] bg-white text-ink sm:h-[4.5rem] sm:w-[4.5rem] ${className}`}>{children}</span>
);

const STEPS: Step[] = [
  {
    title: "Paste the brief",
    text: "FORGE turns your client's wishes into simple promises.",
    wide: [760, 110],
    phone: [110, 90],
    icon: (
      <Tile className="-rotate-6">
        <span className="grid w-8 gap-1">
          <span className="h-1 w-full rounded-full bg-ink/25" />
          <span className="h-1 w-3/4 rounded-full bg-accent" />
          <span className="h-1 w-full rounded-full bg-ink/25" />
          <span className="h-1 w-2/3 rounded-full bg-accent" />
        </span>
      </Tile>
    ),
  },
  {
    title: "FORGE tests it",
    text: "It signs in as pretend users and tries every door.",
    wide: [250, 370],
    phone: [110, 350],
    // Three small faces on a tile the same size as the other steps, so they never reach the words beside them.
    icon: (
      <Tile>
        <span className="flex -space-x-2">
          {["Parent A", "Tutor", "Parent B"].map((n) => (
            <Face key={n} name={n} size={24} ring />
          ))}
        </span>
      </Tile>
    ),
  },
  {
    title: "Fix what broke",
    text: "You get the fix in plain words. Paste it into Lovable.",
    wide: [760, 630],
    phone: [110, 610],
    icon: (
      <Tile className="rotate-6">
        <span className="relative">
          <Icon name="copy" size={26} />
          <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-white bg-accent" />
        </span>
      </Tile>
    ),
  },
  {
    title: "Send the proof",
    text: "Your client gets one link. It opens on any phone.",
    wide: [250, 880],
    phone: [110, 870],
    icon: <Seal size={64} />,
  },
];

// The cords: in from the top, through every step, and out at the bottom toward the Passport.
const WIDE = through([[930, 0], ...STEPS.map((s) => s.wide), [500, 1000]]);
const PHONE = through([[110, 0], ...STEPS.map((s) => s.phone), [110, 1000]]);

export function Process() {
  const [reached, setReached] = useState(0);
  const onReach = (y: number) => {
    // A step lights up once the cord's tip has passed it.
    const n = STEPS.filter((s) => y * 1000 >= s.wide[1] - 20).length;
    setReached((r) => (r === n ? r : n));
  };

  return (
    <section id="how" aria-labelledby="how-title" className="grid-fine relative mt-20 overflow-hidden bg-ember text-white sm:mt-36">
      <div className="mx-auto max-w-[1200px] px-5 pt-24 sm:px-8 sm:pt-32">
        <SectionHead
          light
          id="how-title"
          label="How it works"
          title={
            <>
              Brief in.
              <br />
              Proof out.
            </>
          }
          text="Four steps. You stay in charge."
          link={<Go href="/demo/tour">Try it yourself</Go>}
        />

        <div className="relative mt-14 h-[1040px] md:mt-6 md:h-[1120px]">
          <Cord wide={WIDE} phone={PHONE} onReach={onReach} />
          <ol className="relative h-full">
            {STEPS.map((s, i) => {
              const on = i < reached;
              // Words always face the middle: steps on the right read leftwards, and the other way round.
              const right = s.wide[0] <= 500;
              return (
                <li key={s.title}>
                  {/* wide screens: on the cord, words beside it */}
                  <div
                    className={`absolute hidden items-center gap-6 md:flex ${right ? "" : "flex-row-reverse text-right"}`}
                    style={{
                      top: `${s.wide[1] / 10}%`,
                      left: right ? `${s.wide[0] / 10}%` : undefined,
                      right: right ? undefined : `${100 - s.wide[0] / 10}%`,
                      transform: right ? "translate(-2.25rem, -50%)" : "translate(2.25rem, -50%)",
                    }}
                  >
                    <StepIcon on={on}>{s.icon}</StepIcon>
                    <StepWords n={i + 1} s={s} on={on} />
                  </div>
                  {/* phones: the cord runs down the left */}
                  <div className="absolute left-0 right-0 flex items-center gap-5 md:hidden" style={{ top: `${s.phone[1] / 10}%`, transform: "translateY(-50%)" }}>
                    <span className="grid w-[calc(22%)] shrink-0 place-items-center">
                      <StepIcon on={on}>{s.icon}</StepIcon>
                    </span>
                    <StepWords n={i + 1} s={s} on={on} />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function StepIcon({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span
      className={`grid shrink-0 place-items-center transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${on ? "scale-100 opacity-100" : "scale-75 opacity-40"}`}
      style={{ width: "4.5rem", height: "4.5rem" }}
    >
      {children}
    </span>
  );
}

function StepWords({ n, s, on }: { n: number; s: Step; on: boolean }) {
  return (
    <div className={`max-w-[17rem] transition-opacity duration-700 ${on ? "opacity-100" : "opacity-50"}`}>
      <p className="font-mono text-[0.72rem] text-[#ffb699]">{String(n).padStart(2, "0")}</p>
      <h3 className="mt-1 text-[1.4rem] font-semibold leading-tight tracking-[-0.015em] sm:text-[1.6rem]">{s.title}</h3>
      <p className="mt-1.5 text-[0.95rem] leading-relaxed text-white/75">{s.text}</p>
    </div>
  );
}

/* ---------- The Passport, hanging from the cord ---------- */

// From where the last cord left off (the middle on wide screens, the left on phones) to the badge.
const HANG_WIDE = through([[500, 0], [750, 1000]]);
const HANG_PHONE = through([[110, 0], [500, 1000]]);

/** The pass swings from its clip: scrolling nudges it, and it can be pulled with a finger or mouse. */
function Badge() {
  const swing = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = swing.current;
    if (!el || reduced) return;
    let a = 0;
    let v = 0;
    let raf = 0;
    let drag = false;
    let lastY = window.scrollY;
    let near = false;

    const step = () => {
      raf = 0;
      if (!drag) {
        v += -0.02 * a - 0.07 * v;
        a += v;
      }
      el.style.transform = `rotate(${a.toFixed(3)}deg)`;
      if (drag || Math.abs(a) > 0.03 || Math.abs(v) > 0.03) raf = requestAnimationFrame(step);
      else {
        a = 0;
        v = 0;
        el.style.transform = "rotate(0deg)";
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((e) => {
      near = e.some((x) => x.isIntersecting);
    });
    io.observe(el);
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!near) return;
      v += Math.max(-1.2, Math.min(1.2, dy * 0.035));
      kick();
    };

    const pivot = () => {
      const r = el.getBoundingClientRect();
      // the pivot is the top middle of the swinging part before rotation; close enough while it swings
      return { x: r.left + r.width / 2, y: r.top };
    };
    let p0 = { x: 0, y: 0 };
    const down = (e: PointerEvent) => {
      drag = true;
      p0 = pivot();
      el.setPointerCapture(e.pointerId);
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const ang = (Math.atan2(p0.x - e.clientX, e.clientY - p0.y) * 180) / Math.PI;
      const next = Math.max(-38, Math.min(38, ang));
      v = next - a;
      a = next;
    };
    const up = () => {
      drag = false;
      kick();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div ref={swing} data-badge className="relative mx-auto w-[min(300px,82vw)] origin-top touch-none select-none [will-change:transform]" style={{ cursor: reduced ? undefined : "grab" }}>
      {/* the clip */}
      <div aria-hidden className="mx-auto flex w-10 flex-col items-center">
        <span className="h-3 w-3 rounded-full border-[3px] border-ink bg-paper" />
        <span className="-mt-0.5 h-7 w-6 rounded-[6px] bg-ink" />
        <span className="-mt-1 h-4 w-2 rounded-b-[3px] bg-[#8a8a8a]" />
      </div>
      <div className="relative -mt-1">
        {/* the punched slot the clip goes through */}
        <span aria-hidden className="absolute left-1/2 top-2.5 z-10 h-2 w-9 -translate-x-1/2 rounded-full bg-paper" />
        <PassCard
          status="current"
          notch="bg-paper"
          fields={[
            { label: "Tested", value: "16 Dec 2026" },
            { label: "Version", value: "1" },
          ]}
        />
      </div>
    </div>
  );
}

export function PassportHang() {
  return (
    <section id="passport" aria-labelledby="passport-title" className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
      {/* the cord carries on from How it works down to the clip */}
      <div className="relative h-[110px] md:h-[150px]">
        <Cord wide={HANG_WIDE} phone={HANG_PHONE} />
      </div>
      <div className="grid gap-14 md:grid-cols-2 md:items-center md:gap-0">
        <div className="md:order-2">
          <Badge />
          <p aria-hidden className="hand mt-6 text-center text-[1.35rem] text-muted motion-reduce:hidden">give it a pull</p>
        </div>
        <div className="md:order-1 md:pr-10">
          <Label>The Passport</Label>
          <h2 id="passport-title" className="headline mt-5 text-[2.5rem] sm:text-[3.4rem] lg:text-[3.9rem]">
            One link your client <span className="hl-word">opens.</span>
          </h2>
          <p className="mt-5 max-w-[26rem] text-[1.05rem] leading-relaxed text-muted">No login. No jargon. Every promise and how it went.</p>
          <ul className="mt-7 grid gap-3 text-[0.98rem]">
            {[
              ["Opens on any phone", "share"],
              ["No private details, ever", "lock"],
              ["Checks itself each time it's opened", "refresh"],
            ].map(([t, ic]) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-paper-2">
                  <Icon name={ic as "share" | "lock" | "refresh"} size={16} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
            <Cta href="/demo/tour">Make one in the demo</Cta>
            <Go href="#living-proof" className="text-rust">
              How it stays honest
            </Go>
          </div>
        </div>
      </div>
    </section>
  );
}
