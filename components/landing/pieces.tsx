// Shared visual pieces for the landing page: the forge glow, the copper seal and the
// client's phone. No code or technical identifiers appear in any of them.
"use client";
import { useId, type CSSProperties, type ReactNode } from "react";
import { BrandMark, MARK } from "@/components/Brand";
import { Icon } from "@/components/marks";

/* ---------- The forge glow ---------- */

/** Warm light compositions for image cards. Brand oranges only; colour here is atmosphere, not meaning. */
export const GLOWS = [
  "radial-gradient(70% 60% at 18% 22%, #e18363 0%, rgba(225,131,99,0) 70%), radial-gradient(60% 70% at 85% 85%, #a8421f 0%, rgba(168,66,31,0) 70%), radial-gradient(50% 50% at 80% 10%, #f5d5cb 0%, rgba(245,213,203,0) 70%), #ebac97",
  "radial-gradient(65% 60% at 80% 18%, #d85a30 0%, rgba(216,90,48,0) 70%), radial-gradient(60% 60% at 12% 88%, #f5d5cb 0%, rgba(245,213,203,0) 70%), radial-gradient(50% 50% at 30% 30%, #ebac97 0%, rgba(235,172,151,0) 70%), #e8a088",
  "radial-gradient(70% 60% at 50% 100%, #a8421f 0%, rgba(168,66,31,0) 72%), radial-gradient(55% 55% at 15% 15%, #f5d5cb 0%, rgba(245,213,203,0) 70%), radial-gradient(55% 55% at 90% 25%, #e18363 0%, rgba(225,131,99,0) 70%), #df8d70",
  "radial-gradient(60% 70% at 10% 50%, #d85a30 0%, rgba(216,90,48,0) 70%), radial-gradient(60% 60% at 95% 60%, #f5d5cb 0%, rgba(245,213,203,0) 70%), radial-gradient(40% 40% at 60% 10%, #a8421f 0%, rgba(168,66,31,0) 70%), #e59478",
  "radial-gradient(70% 70% at 70% 30%, #e18363 0%, rgba(225,131,99,0) 70%), radial-gradient(60% 60% at 20% 90%, #a8421f 0%, rgba(168,66,31,0) 70%), radial-gradient(45% 45% at 15% 15%, #f7e6de 0%, rgba(247,230,222,0) 70%), #e39a80",
  "radial-gradient(70% 60% at 30% 20%, #f5d5cb 0%, rgba(245,213,203,0) 70%), radial-gradient(70% 70% at 80% 80%, #d85a30 0%, rgba(216,90,48,0) 70%), radial-gradient(40% 40% at 10% 80%, #a8421f 0%, rgba(168,66,31,0) 70%), #eaa68e",
  // 6: ember, dark enough for white text (white on #a8421f is 6.3:1)
  "radial-gradient(60% 55% at 85% 10%, #c4502a 0%, rgba(196,80,42,0) 70%), radial-gradient(70% 60% at 10% 100%, #7d2f14 0%, rgba(125,47,20,0) 70%), radial-gradient(45% 45% at 20% 25%, #b9481f 0%, rgba(185,72,31,0) 70%), #9a3c1b",
] as const;

/** The warm light behind a framed page, like a furnace behind the work. */
export function ForgeBackdrop() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 bg-[#e9a48a]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 0% 10%, #d85a30 0%, rgba(216,90,48,0) 70%), radial-gradient(50% 50% at 100% 30%, #a8421f 0%, rgba(168,66,31,0) 70%), radial-gradient(60% 50% at 30% 100%, #e18363 0%, rgba(225,131,99,0) 70%), radial-gradient(50% 45% at 100% 100%, #f5d5cb 0%, rgba(245,213,203,0) 70%)",
        }}
      />
      <div className="stripes drift absolute inset-0 opacity-60" />
      <div className="grain absolute inset-0" />
    </div>
  );
}

/** A rounded card of warm light with soft vertical stripes, like light through a furnace grille. */
export function GlowCard({ glow = 0, className = "", children, style }: { glow?: number; className?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`relative isolate overflow-hidden ${className}`} style={{ background: GLOWS[glow % GLOWS.length], ...style }}>
      <div aria-hidden className="stripes drift absolute inset-0 -z-10 opacity-70" />
      <div aria-hidden className="grain absolute inset-0 -z-10" />
      {children}
    </div>
  );
}

/* ---------- The seal ---------- */

/** A copper seal: the Passport's mark, drawn as an object. Turns once in a while; loses its colour when the proof stops vouching. */
export function Seal({ size = 220, date = "16 Dec 2026", spin = true, muted = false, className = "" }: { size?: number; date?: string; spin?: boolean; muted?: boolean; className?: string }) {
  const rim = `FORGE PROOF   ${date.toUpperCase()}   EVERY RELEASE EARNS ITS PROOF   `;
  const id = useId().replace(/:/g, "");
  return (
    <div
      className={`relative transition-[filter,opacity] duration-700 ${className}`}
      style={{ width: size, height: size, perspective: 900, filter: muted ? "grayscale(1)" : "none", opacity: muted ? 0.5 : 1 }}
      role="img"
      aria-label={muted ? `FORGE proof seal, ${date}, no longer current` : `FORGE proof seal, ${date}`}
    >
      <div aria-hidden className="absolute inset-x-[12%] -bottom-[9%] h-[14%] rounded-[50%] bg-ink/35 blur-xl" />
      <div className={`relative h-full w-full ${spin && !muted ? "coin" : ""}`} style={{ transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden className="drop-shadow-[0_18px_24px_rgba(120,45,18,0.35)]">
          <defs>
            <radialGradient id={`${id}-seal-metal`} cx="34%" cy="28%" r="80%">
              <stop offset="0%" stopColor="#f8c9b4" />
              <stop offset="32%" stopColor="#e47a52" />
              <stop offset="62%" stopColor="#c4502a" />
              <stop offset="100%" stopColor="#7d2f14" />
            </radialGradient>
            <radialGradient id={`${id}-seal-face`} cx="40%" cy="35%" r="75%">
              <stop offset="0%" stopColor="#e88a66" />
              <stop offset="70%" stopColor="#b9481f" />
              <stop offset="100%" stopColor="#8f3716" />
            </radialGradient>
            <radialGradient id={`${id}-seal-shine`} cx="30%" cy="22%" r="45%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <path id={`${id}-seal-rim`} d="M100,100 m-79,0 a79,79 0 1,1 158,0 a79,79 0 1,1 -158,0" />
          </defs>
          {/* scalloped edge, like a pressed seal */}
          <g fill={`url(#${id}-seal-metal)`}>
            {Array.from({ length: 36 }, (_, i) => {
              const a = (i / 36) * Math.PI * 2;
              return <circle key={i} cx={(100 + Math.cos(a) * 92).toFixed(2)} cy={(100 + Math.sin(a) * 92).toFixed(2)} r="8.5" />;
            })}
            <circle cx="100" cy="100" r="93" />
          </g>
          <circle cx="100" cy="100" r="88" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" />
          <circle cx="100" cy="100" r="66" fill={`url(#${id}-seal-face)`} />
          <circle cx="100" cy="100" r="66" fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth="1" />
          <text fill="#fff" fillOpacity="0.92" fontFamily="var(--font-mona), sans-serif" fontWeight="650" fontSize="10.5" letterSpacing="2.2">
            <textPath href={`#${id}-seal-rim`} textLength={490} lengthAdjust="spacing">{rim}</textPath>
          </text>
          <g transform="translate(69 69) scale(0.465)" fill="#fff" fillOpacity="0.95">
            <path d={MARK} />
          </g>
          <circle cx="100" cy="100" r="98" fill={`url(#${id}-seal-shine)`} />
        </svg>
      </div>
    </div>
  );
}

/* ---------- The client's phone ---------- */

export type PhoneStatus = "waiting" | "checking" | "current" | "out_of_date" | "broken";
export type PhoneRow = { text: string; state: "held" | "broke" | "untested" | "pending" };

const PANEL: Record<PhoneStatus, { word: string; text: string; panel: string; word_c: string; icon: "clock" | "refresh" | "check" | "dash" | "cross" }> = {
  waiting: { word: "Not verified yet", text: "FORGE is checking the live app.", panel: "bg-paper-2", word_c: "text-ink", icon: "clock" },
  checking: { word: "Checking again", text: "Testing every rule on the new version.", panel: "bg-paper-2", word_c: "text-ink", icon: "refresh" },
  current: { word: "Current", text: "The live app is the version that was tested.", panel: "bg-pass-soft", word_c: "text-pass", icon: "check" },
  out_of_date: { word: "Out of date", text: "A new version went live after this proof.", panel: "bg-stale-soft", word_c: "text-ink", icon: "dash" },
  broken: { word: "Broken", text: "A rule failed on the version that's live now.", panel: "bg-fail-soft", word_c: "text-fail", icon: "cross" },
};

const ROW: Record<PhoneRow["state"], { word: string; c: string }> = {
  held: { word: "Held", c: "text-pass" },
  broke: { word: "Broke", c: "text-fail" },
  untested: { word: "Not tested", c: "text-muted" },
  pending: { word: "Waiting", c: "text-muted" },
};

/** The Proof Passport as the client sees it on their phone. */
export function PhonePassport({
  status,
  rows,
  date = "16 Dec 2026",
  className = "",
  width = 250,
}: {
  status: PhoneStatus;
  rows: PhoneRow[];
  date?: string;
  className?: string;
  width?: number;
}) {
  const p = PANEL[status];
  return (
    <div className={`rounded-[2.4rem] bg-ink p-[9px] text-ink shadow-[0_40px_80px_-30px_rgba(17,18,20,0.55)] ${className}`} style={{ width }}>
      <div className="relative overflow-hidden rounded-[1.95rem] bg-white text-ink">
        <div aria-hidden className="absolute left-1/2 top-2 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-ink" />
        <div className="px-4 pb-5 pt-10">
          <p className="flex items-center gap-1.5 text-[0.68rem] font-medium text-muted">
            <BrandMark size={11} className="text-accent" /> Proof Passport
          </p>
          <p className="headline mt-1.5 text-[1.3rem] leading-tight">Brightpath Tutors</p>
          <p className="text-[0.7rem] text-muted">Built by Ade Studio</p>
          <div key={status} className={`fade-in mt-3 rounded-2xl px-3 py-3 ${p.panel}`}>
            <p className={`flex items-center gap-1.5 text-[0.95rem] font-semibold ${p.word_c}`}>
              <Icon name={p.icon} size={16} className={status === "checking" ? "spin" : ""} /> {p.word}
            </p>
            <p className="mt-0.5 text-[0.7rem] leading-snug text-ink/75">{p.text}</p>
          </div>
          <p className="mt-3 text-[0.68rem] text-muted">Tested {date}</p>
          <ul className="mt-1.5 grid">
            {rows.map((r) => (
              <li key={r.text} className="flex items-start justify-between gap-2 border-t border-line-soft py-1.5 text-[0.7rem] leading-snug">
                <span className="text-ink/85">{r.text}</span>
                <span className={`shrink-0 font-semibold ${ROW[r.state].c}`}>{ROW[r.state].word}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** A small avatar with initials, for the made-up test people. */
export function Avatar({ name, tone = "paper" }: { name: string; tone?: "paper" | "accent" | "ink" }) {
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2);
  const c = tone === "accent" ? "bg-accent-soft text-rust" : tone === "ink" ? "bg-ink text-paper" : "bg-paper-2 text-ink";
  return <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.7rem] font-semibold ${c}`}>{initials}</span>;
}
