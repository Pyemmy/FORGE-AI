// The Passport's ink stamp: the one bold element in FORGE's look.
// The release and the test date sit around the rim, the verdict in the middle.
// An out-of-date proof keeps its stamp, cancelled.
import type { ProofStatus } from "@/lib/types";

const VERDICT: Record<ProofStatus, { lines: string[]; color: string }> = {
  current: { lines: ["Proof", "current"], color: "var(--color-pass)" },
  out_of_date: { lines: ["Out of", "date"], color: "var(--color-stale)" },
  broken: { lines: ["Rule", "broken"], color: "var(--color-fail)" },
  unreachable: { lines: ["Not", "checked"], color: "var(--color-muted)" },
};

export function Stamp({
  status,
  release,
  date,
  size = 176,
  animate = true,
}: {
  status: ProofStatus;
  release: string;
  date: string;
  size?: number;
  animate?: boolean;
}) {
  const v = VERDICT[status];
  const id = `stamp-${status}-${release}`;
  const rim = `FORGE PROOF — RELEASE ${release.toUpperCase()} — ${date.toUpperCase()} —`;
  return (
    <div
      className={animate ? "stamp-land" : ""}
      style={{ width: size, height: size, color: v.color, transform: "rotate(-5deg)", ["--stamp-rotate" as string]: "-5deg" }}
      role="img"
      aria-label={`Stamp: ${v.lines.join(" ")}. Release ${release}, tested ${date}.`}
    >
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden>
        <defs>
          <filter id={`${id}-ink`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
          </filter>
          <path id={`${id}-rim`} d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
        </defs>
        <g filter={`url(#${id}-ink)`} fill="none" stroke="currentColor" opacity="0.94">
          <circle cx="100" cy="100" r="92" strokeWidth="4.5" />
          <circle cx="100" cy="100" r="61" strokeWidth="1.6" />
          <text fill="currentColor" stroke="none" fontFamily="var(--font-plex-sans), sans-serif" fontWeight="600" fontSize="11.2" letterSpacing="1.6">
            <textPath href={`#${id}-rim`} startOffset="0" textLength={470} lengthAdjust="spacing">{rim}</textPath>
          </text>
          <text x="100" y={v.lines.length > 1 ? 96 : 108} textAnchor="middle" fill="currentColor" stroke="none" fontFamily="var(--font-newsreader), serif" fontWeight="600" fontSize="27">
            {v.lines.map((l, i) => (
              <tspan key={l} x="100" dy={i === 0 ? 0 : 27}>{l}</tspan>
            ))}
          </text>
          {status === "out_of_date" && (
            // Cancelled across the rim only, so the verdict stays readable.
            <g strokeWidth="4.5" strokeLinecap="round">
              <path d="M11 58 L43 73" />
              <path d="M157 127 L189 142" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
