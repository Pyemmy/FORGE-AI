// The logo and wordmark live here only, so the real logo is a one-file swap (CLAUDE.md §9).
import Link from "next/link";

export function BrandMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2.25" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="1.8 1.6" />
      <path d="M11.8 16.4l3 3 5.6-6.2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Brand({ href = "/", size = "md", tone = "ink" }: { href?: string | null; size?: "sm" | "md"; tone?: "ink" | "light" }) {
  const inner = (
    <span className={`inline-flex items-center gap-2 ${tone === "light" ? "text-white" : "text-ink"}`}>
      <BrandMark size={size === "sm" ? 22 : 28} />
      <span className={`font-display font-semibold tracking-[0.06em] ${size === "sm" ? "text-base" : "text-lg"}`}>FORGE</span>
    </span>
  );
  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex min-h-11 items-center rounded-sm" aria-label="FORGE home">
      {inner}
    </Link>
  );
}
