// Pure display pieces, usable from server and client components.
import type { ReactNode } from "react";
import type { Outcome, ProjectStatus } from "@/lib/types";

export type IconName =
  | "check" | "cross" | "dash" | "clock" | "refresh" | "copy" | "external" | "chevron" | "alert" | "lock" | "plus" | "spark";

const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  cross: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  dash: <path d="M6 12h12" />,
  clock: (<><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>),
  refresh: (<><path d="M19 12a7 7 0 1 1-2.05-4.95" /><path d="M19 5v4h-4" /></>),
  copy: (<><rect x="8.5" y="8.5" width="10" height="10" rx="2" /><path d="M15.5 8.5V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6.5a2 2 0 0 0 2 2h1.5" /></>),
  external: (<><path d="M13 5h6v6" /><path d="M19 5l-8 8" /><path d="M17 13.5V18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4.5" /></>),
  chevron: <path d="M9 6l6 6-6 6" />,
  alert: (<><path d="M12 4l9 16H3z" /><path d="M12 10v4.5M12 17.2v.3" /></>),
  lock: (<><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  spark: <path d="M12 4v4M12 16v4M4 12h4M16 12h4M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2" />,
};

export function Icon({ name, size = 18, className = "", label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {PATHS[name]}
    </svg>
  );
}

const OUTCOME: Record<Outcome, { word: string; icon: IconName; cls: string }> = {
  pass: { word: "Passed", icon: "check", cls: "text-pass" },
  fail: { word: "Failed", icon: "cross", cls: "text-fail" },
  inconclusive: { word: "Not tested", icon: "dash", cls: "text-muted" },
  error: { word: "Couldn't run", icon: "alert", cls: "text-muted" },
};

/** Outcome as a word and an icon. Colour is never the only signal. */
export function OutcomeMark({ outcome, className = "" }: { outcome: Outcome; className?: string }) {
  const o = OUTCOME[outcome];
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${o.cls} ${className}`}>
      <Icon name={o.icon} size={18} />
      {o.word}
    </span>
  );
}

export const STATUS_COPY: Record<ProjectStatus, { word: string; icon: IconName; text: string; soft: string }> = {
  current: { word: "Current", icon: "check", text: "text-pass", soft: "bg-pass-soft" },
  out_of_date: { word: "Out of date", icon: "clock", text: "text-stale", soft: "bg-stale-soft" },
  broken: { word: "Broken", icon: "cross", text: "text-fail", soft: "bg-fail-soft" },
  unreachable: { word: "Can't check now", icon: "alert", text: "text-muted", soft: "bg-line-soft" },
  not_verified: { word: "Not verified yet", icon: "dash", text: "text-muted", soft: "bg-line-soft" },
};

export function StatusMark({ status, className = "" }: { status: ProjectStatus; className?: string }) {
  const s = STATUS_COPY[status];
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${s.text} ${className}`}>
      <Icon name={s.icon} size={18} />
      {s.word}
    </span>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 shrink-0 motion-safe:animate-spin ${className}`} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

