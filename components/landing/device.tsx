// The client's phone and what it shows: an iPhone 17-style frame, the Proof Passport as a
// wallet pass, and the made-up people who test the app. Shared by the landing page and the tour.
"use client";
import { useId, type ReactNode } from "react";
import { BrandMark, Logo } from "@/components/Brand";
import { Icon } from "@/components/marks";
import { Seal } from "./pieces";

/* ---------- iPhone 17 frame ---------- */

/** Drawn at this width, then scaled, so every size keeps the same proportions. */
const BASE = 340;
const RIM = 4.5;
const BEZEL = 8;
const SCREEN_W = BASE - 2 * (RIM + BEZEL);
const SCREEN_H = Math.round(SCREEN_W * 2.174);
const BASE_H = SCREEN_H + 2 * (RIM + BEZEL);
export const PHONE_RATIO = BASE_H / BASE;

export type Finish = "silver" | "orange" | "black";

const FINISH: Record<Finish, { band: string; key: string; edge: string }> = {
  silver: {
    band: "linear-gradient(90deg,#a9abaf 0%,#f4f4f5 5%,#c4c6c9 13%,#e4e5e7 50%,#c4c6c9 87%,#f4f4f5 95%,#a9abaf 100%)",
    key: "linear-gradient(90deg,#9a9ca0,#e9eaeb 45%,#a5a7ab)",
    edge: "rgba(255,255,255,0.7)",
  },
  orange: {
    band: "linear-gradient(90deg,#9b3f17 0%,#f4a06c 5%,#cf6a33 13%,#e8834a 50%,#cf6a33 87%,#f4a06c 95%,#9b3f17 100%)",
    key: "linear-gradient(90deg,#94401a,#f0975f 45%,#a8481d)",
    edge: "rgba(255,214,190,0.65)",
  },
  black: {
    band: "linear-gradient(90deg,#141416 0%,#5a5a60 5%,#2a2a2e 13%,#3a3a3f 50%,#2a2a2e 87%,#5a5a60 95%,#141416 100%)",
    key: "linear-gradient(90deg,#1c1c1f,#55555b 45%,#222225)",
    edge: "rgba(255,255,255,0.18)",
  },
};

// Side keys, as share of the frame's height: action button, volume up and down on the left;
// side button and the flush camera control on the right.
const KEYS: { side: "left" | "right"; top: number; len: number; flush?: boolean }[] = [
  { side: "left", top: 0.17, len: 0.045 },
  { side: "left", top: 0.245, len: 0.085 },
  { side: "left", top: 0.35, len: 0.085 },
  { side: "right", top: 0.275, len: 0.13 },
  { side: "right", top: 0.555, len: 0.07, flush: true },
];

/**
 * A phone in the shape of an iPhone 17: a metal band, a thin black border, the Dynamic Island,
 * the status bar and the home indicator. Children fill the screen.
 */
export function IPhone({
  width = 300,
  finish = "silver",
  scroll = false,
  label,
  className = "",
  shadow = true,
  children,
}: {
  width?: number;
  finish?: Finish;
  /** Let the screen scroll (the tour). Otherwise the screen clips. */
  scroll?: boolean;
  label?: string;
  className?: string;
  shadow?: boolean;
  children: ReactNode;
}) {
  const k = width / BASE;
  const f = FINISH[finish];
  const outerR = 58;
  return (
    <div role="group" aria-label={label} className={`relative shrink-0 ${className}`} style={{ width, height: Math.round(BASE_H * k) }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: BASE, height: BASE_H, transform: `scale(${k})` }}>
        {shadow && (
          <>
            <div aria-hidden className="absolute inset-x-[8%] bottom-[-3%] h-[10%] rounded-[50%] bg-ink/30 blur-2xl" />
            <div aria-hidden className="absolute inset-0 rounded-[58px] shadow-[0_60px_90px_-40px_rgba(17,18,20,0.6),0_20px_36px_-22px_rgba(17,18,20,0.45)]" />
          </>
        )}
        {KEYS.map((b, i) => (
          <span
            key={i}
            aria-hidden
            className="absolute"
            style={{
              [b.side]: b.flush ? -1 : -2.6,
              top: b.top * BASE_H,
              height: b.len * BASE_H,
              width: b.flush ? 3 : 4,
              background: b.flush ? "linear-gradient(90deg,#2b2b2e,#6b6b70)" : f.key,
              borderRadius: b.side === "left" ? "3px 0 0 3px" : "0 3px 3px 0",
            }}
          />
        ))}
        {/* the metal band */}
        <div aria-hidden className="absolute inset-0" style={{ borderRadius: outerR, background: f.band, boxShadow: `inset 0 0 0 0.75px ${f.edge}, inset 0 1.5px 1px rgba(255,255,255,0.35), inset 0 -1.5px 1px rgba(0,0,0,0.18)` }} />
        {/* the black border around the glass */}
        <div className="absolute bg-[#08080a]" style={{ inset: RIM, borderRadius: outerR - RIM, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.07)" }}>
          <div className="absolute overflow-hidden bg-white" style={{ inset: BEZEL, borderRadius: outerR - RIM - BEZEL }}>
            <div className={`h-full ${scroll ? "overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"}`}>{children}</div>
            <StatusBar fade={scroll} />
            <span aria-hidden className="absolute left-1/2 top-[9px] h-[29px] w-[97px] -translate-x-1/2 rounded-full bg-black">
              <span className="absolute right-[13px] top-1/2 h-[9px] w-[9px] -translate-y-1/2 rounded-full bg-[#14161c] shadow-[inset_0_0_0_1.5px_#1e2230]" />
            </span>
            <span aria-hidden className="pointer-events-none absolute bottom-[7px] left-1/2 h-[4.5px] w-[112px] -translate-x-1/2 rounded-full bg-ink/85" />
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0)_30%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar({ fade }: { fade: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 flex h-[50px] items-start justify-between px-[38px] pt-[15px] text-ink ${fade ? "bg-gradient-to-b from-white from-60% to-white/0" : ""}`}>
      <span className="w-[52px] text-center text-[14.5px] font-semibold tracking-[-0.01em]" style={{ fontStretch: "100%" }}>9:41</span>
      <span className="flex items-center gap-[5px] pt-[3px]">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.6" y="5" width="3" height="6" rx="0.8" />
          <rect x="9.2" y="2.6" width="3" height="8.4" rx="0.8" />
          <rect x="13.8" y="0" width="3" height="11" rx="0.8" />
        </svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
          <path d="M7.5 2.3c2.2 0 4.2.8 5.7 2.2l1.1-1.1A9.6 9.6 0 0 0 7.5.7 9.6 9.6 0 0 0 .7 3.4l1.1 1.1a8.1 8.1 0 0 1 5.7-2.2z" />
          <path d="M7.5 5.4c1.4 0 2.6.5 3.6 1.4l1.1-1.1a6.6 6.6 0 0 0-9.4 0l1.1 1.1c1-.9 2.2-1.4 3.6-1.4z" />
          <path d="M9.9 7.9a3.4 3.4 0 0 0-4.8 0l2.4 2.4z" />
        </svg>
        <svg width="26" height="12" viewBox="0 0 26 12">
          <rect x="0.6" y="0.6" width="22" height="10.8" rx="3.4" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
          <rect x="2.3" y="2.3" width="17" height="7.4" rx="2" fill="currentColor" />
          <path d="M24.2 4v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

/* ---------- The Proof Passport, as a wallet pass ---------- */

export type PassStatus = "waiting" | "checking" | "current" | "out_of_date" | "broken" | "unreachable";
export type PassRowState = "held" | "broke" | "untested" | "pending" | "checking";
export type PassRow = { text: string; state: PassRowState };

const STATUS: Record<PassStatus, { word: string; text: string; pill: string; dot: string }> = {
  waiting: { word: "Not verified yet", text: "FORGE is checking the live app before it vouches for it.", pill: "bg-white text-ink", dot: "bg-stone" },
  checking: { word: "Checking", text: "Testing every promise on the version that's live now.", pill: "bg-white text-ink", dot: "" },
  current: { word: "Current", text: "The live app is the exact version that was tested.", pill: "bg-pass-soft text-pass", dot: "bg-pass-mark" },
  out_of_date: { word: "Out of date", text: "A new version went live after this proof. It needs checking again.", pill: "bg-stale-soft text-ink", dot: "bg-stale" },
  broken: { word: "Broken", text: "A promise broke on the version that's live now.", pill: "bg-fail-soft text-fail", dot: "bg-fail" },
  unreachable: { word: "Can't check now", text: "FORGE couldn't reach the live app just now.", pill: "bg-white text-ink", dot: "bg-stone" },
};

const ROW: Record<PassRowState, { word: string; c: string }> = {
  held: { word: "Held", c: "text-pass" },
  broke: { word: "Broke", c: "text-fail" },
  untested: { word: "Not tested", c: "text-muted" },
  pending: { word: "Waiting", c: "text-muted" },
  checking: { word: "Checking", c: "text-rust" },
};

const EMBER =
  "radial-gradient(110% 85% at 100% 0%, #e8865c 0%, rgba(232,134,92,0) 55%), radial-gradient(90% 80% at 0% 100%, #6f2810 0%, rgba(111,40,16,0) 65%), linear-gradient(155deg, #c4502a 0%, #973a19 100%)";
const GRAPHITE =
  "radial-gradient(110% 85% at 100% 0%, #55565c 0%, rgba(85,86,92,0) 55%), linear-gradient(155deg, #393a3f 0%, #1d1e21 100%)";

/** The pass itself: ember while it vouches for the live app, graphite when it doesn't. */
export function PassCard({
  client = "Brightpath Tutors",
  builder = "Ade Studio",
  date = "16 Dec 2026",
  status,
  fields,
  stampKey,
  className = "",
}: {
  client?: string;
  builder?: string;
  date?: string;
  status: PassStatus;
  fields: { label: string; value: string; mono?: boolean }[];
  stampKey?: string | number;
  className?: string;
}) {
  const s = STATUS[status];
  const vouch = status === "current";
  return (
    <div className={`relative isolate overflow-hidden rounded-[22px] px-[18px] pb-4 pt-4 text-left text-white shadow-[0_22px_34px_-22px_rgba(110,40,16,0.75)] ${className}`} style={{ fontStretch: "100%" }}>
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: GRAPHITE }} />
      <div aria-hidden className="absolute inset-0 -z-10 transition-opacity duration-700" style={{ background: EMBER, opacity: vouch ? 1 : 0 }} />
      <div aria-hidden className="stripes absolute inset-0 -z-10 opacity-[0.28]" />
      <div aria-hidden className="grain absolute inset-0 -z-10" />
      <div className="flex items-start justify-between gap-2">
        <Logo height={12} className="mt-1.5 text-white" markClass="text-white" />
        <div key={stampKey} className={vouch && stampKey !== undefined ? "stamp" : ""}>
          <Seal size={66} spin={false} muted={!vouch} date={date} className="-mr-2 -mt-2" />
        </div>
      </div>
      <p className="mt-0.5 text-[11px] text-white/70">Prepared for</p>
      <p className="headline text-[25px] leading-[1.05]">{client}</p>
      <p className="mt-1 text-[12px] text-white/80">Built by {builder}</p>
      <p key={status} aria-live="polite" className={`pop-in mt-3.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${s.pill}`}>
        {status === "checking" ? <span aria-hidden className="spin block h-2.5 w-2.5 rounded-full border-[1.5px] border-line border-t-accent" /> : <span aria-hidden className={`h-2 w-2 rounded-full ${s.dot}`} />}
        {s.word}
      </p>
      <div aria-hidden className="relative -mx-[18px] mt-4 border-t border-dashed border-white/30">
        <span className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-white" />
        <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-white" />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3">
        {fields.map((x) => (
          <div key={x.label} className="min-w-0">
            <dt className="text-[10.5px] text-white/70">{x.label}</dt>
            <dd className={`mt-0.5 truncate text-[13px] font-semibold ${x.mono ? "hash" : ""}`}>{x.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function RowMark({ state, size = 18 }: { state: PassRowState; size?: number }) {
  const box = { width: size, height: size };
  const icon = Math.round(size * 0.6);
  if (state === "checking") return <span aria-hidden style={box} className="spin block shrink-0 rounded-full border-2 border-line border-t-accent" />;
  if (state === "held") return <span aria-hidden style={box} className="pop-in grid shrink-0 place-items-center rounded-full bg-pass-mark text-white"><Icon name="check" size={icon} /></span>;
  if (state === "broke") return <span aria-hidden style={box} className="pop-in grid shrink-0 place-items-center rounded-full bg-fail text-white"><Icon name="cross" size={icon} /></span>;
  if (state === "untested") return <span aria-hidden style={box} className="grid shrink-0 place-items-center rounded-full bg-paper-2 text-muted"><Icon name="dash" size={icon} /></span>;
  return <span aria-hidden style={box} className="block shrink-0 rounded-full border-[1.5px] border-dashed border-stone" />;
}

/**
 * The Proof Passport as the client sees it: a pass with the seal, the status, and every promise
 * in plain words. `fields` sit on the pass; `action` sits under the status line (Re-verify, in the tour).
 */
export function PassView({
  client = "Brightpath Tutors",
  builder = "Ade Studio",
  date = "16 Dec 2026",
  status,
  rows,
  fields,
  action,
  stampKey,
}: {
  client?: string;
  builder?: string;
  date?: string;
  status: PassStatus;
  rows: PassRow[];
  fields?: { label: string; value: string; mono?: boolean }[];
  action?: ReactNode;
  /** Change it to stamp the seal again. */
  stampKey?: string | number;
}) {
  const s = STATUS[status];
  const held = rows.filter((r) => r.state === "held").length;
  const tested = rows.filter((r) => r.state === "held" || r.state === "broke").length;
  const f = fields ?? [
    { label: "Tested", value: date },
    { label: "Promises held", value: `${held} of ${rows.length}` },
  ];
  return (
    <div className="min-h-full bg-white pb-8 text-left text-ink" style={{ fontStretch: "100%" }}>
      <div className="h-[54px]" />
      <div className="flex items-center justify-between px-[18px]">
        <span className="flex items-center gap-1.5 text-[12.5px] font-semibold">
          <BrandMark size={13} className="text-accent" /> Proof Passport
        </span>
        <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-paper-2 text-ink">
          <Icon name="share" size={14} />
        </span>
      </div>

      <div className="px-3 pt-3">
        <PassCard client={client} builder={builder} date={date} status={status} fields={f} stampKey={stampKey} />
      </div>

      <div className="px-[18px]">
        <p key={status} className="fade-in mt-3.5 text-[12.5px] leading-snug text-ink/80">{s.text}</p>
        {action}
        <div className="mt-5 flex items-baseline justify-between gap-2">
          <p className="text-[13px] font-semibold">What was checked</p>
          <p className="text-[11.5px] text-muted">{tested ? `${held} of ${rows.length} held` : `${rows.length} promises`}</p>
        </div>
        <ul className="mt-1">
          {rows.map((r) => (
            <li key={r.text} className="flex items-start gap-2.5 border-t border-line-soft py-2.5 first:border-t-0">
              <RowMark state={r.state} />
              <span className="min-w-0 flex-1 text-[12.5px] leading-snug">{r.text}</span>
              <span className={`shrink-0 pt-px text-[11.5px] font-semibold ${ROW[r.state].c}`}>{ROW[r.state].word}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-[14px] bg-paper px-3 py-2.5 text-[11px] leading-relaxed text-muted">
          Not a security certificate. FORGE only looked at data, for these promises, on one version. Payments, uploads and speed weren&rsquo;t tested.
        </p>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <Icon name="refresh" size={12} /> Checks itself every time it&rsquo;s opened
        </p>
      </div>
    </div>
  );
}

/* ---------- The made-up people ---------- */

type Look = { skin: string; hair: string; style: "afro" | "short" | "bun"; shirt: string; bg: string };
const LOOKS: Record<string, Look> = {
  "Parent A": { skin: "#8d5524", hair: "#1d1512", style: "afro", shirt: "#d85a30", bg: "#f5d5cb" },
  "Parent B": { skin: "#f0c8a0", hair: "#7a4a2a", style: "short", shirt: "#3c4a5c", bg: "#e3e7ec" },
  Tutor: { skin: "#c68642", hair: "#24170f", style: "bun", shirt: "#26272b", bg: "#efece6" },
};

/** A small illustrated portrait of one of the made-up test people. */
export function Face({ name, size = 40, ring = false, className = "" }: { name: string; size?: number; ring?: boolean; className?: string }) {
  const l = LOOKS[name] ?? LOOKS["Parent B"]!;
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className={`shrink-0 rounded-full ${ring ? "ring-2 ring-white" : ""} ${className}`}>
      <defs>
        <clipPath id={`${id}-c`}><circle cx="24" cy="24" r="24" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect width="48" height="48" fill={l.bg} />
        {l.style === "afro" && <circle cx="24" cy="19.5" r="12.6" fill={l.hair} />}
        {l.style === "bun" && <circle cx="24" cy="9" r="5.2" fill={l.hair} />}
        <path d="M6.5 50c0-10.4 7.8-16.4 17.5-16.4S41.5 39.6 41.5 50z" fill={l.shirt} />
        <rect x="20.4" y="26" width="7.2" height="9" rx="3" fill={l.skin} />
        <ellipse cx="24" cy="21.2" rx="8.2" ry="9" fill={l.skin} />
        {l.style === "short" && <path d="M15.6 20.6c-.7-6.7 3.4-11.1 8.6-11.1 5.6 0 9.3 4.2 8.3 10.7-1.6-3.6-4.8-5.7-9-5.4-3.6.2-6.4 2.2-7.9 5.8z" fill={l.hair} />}
        {l.style === "bun" && <path d="M15.8 21.2c-.8-7.1 3.2-11.5 8.2-11.5s9 4.4 8.2 11.5c-1-4.1-4-6.7-8.2-6.7s-7.2 2.6-8.2 6.7z" fill={l.hair} />}
        {l.style === "afro" && <path d="M16.2 17.6c1.5-3.9 4.4-5.9 7.8-5.9s6.3 2 7.8 5.9c-2.4-1.5-5-2.1-7.8-2.1s-5.4.6-7.8 2.1z" fill={l.hair} />}
        <circle cx="21" cy="21.4" r="0.95" fill="#1d1512" fillOpacity="0.8" />
        <circle cx="27" cy="21.4" r="0.95" fill="#1d1512" fillOpacity="0.8" />
        <path d="M21.7 25.3c1.4 1.05 3.2 1.05 4.6 0" stroke="#1d1512" strokeOpacity="0.55" strokeWidth="1" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* ---------- Hand-drawn arrows ---------- */

const ARROWS = {
  /** curls down and to the right */
  "down-right": { d: "M6 8 C 34 2, 58 12, 64 40", head: "M55 34 L64 41 L67 30", vb: "0 0 72 48" },
  /** curls down and to the left */
  "down-left": { d: "M66 8 C 38 2, 14 12, 8 40", head: "M17 34 L8 41 L5 30", vb: "0 0 72 48" },
  /** a short swoop to the right */
  right: { d: "M4 30 C 22 8, 46 8, 66 22", head: "M56 14 L67 22 L56 29", vb: "0 0 72 40" },
  /** a short swoop to the left */
  left: { d: "M68 30 C 50 8, 26 8, 6 22", head: "M16 14 L5 22 L16 29", vb: "0 0 72 40" },
} as const;

/** A scribbled arrow, drawn on when it appears. */
export function Scribble({ dir = "down-right", width = 72, className = "", delay = 0 }: { dir?: keyof typeof ARROWS; width?: number; className?: string; delay?: number }) {
  const a = ARROWS[dir];
  return (
    <svg viewBox={a.vb} width={width} aria-hidden className={`overflow-visible ${className}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={a.d} pathLength={1} className="draw" style={{ animationDelay: `${delay}ms` }} />
      <path d={a.head} pathLength={1} className="draw" style={{ animationDelay: `${delay + 500}ms` }} />
    </svg>
  );
}
