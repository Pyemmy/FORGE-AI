// Small building blocks shared by every landing section. No hooks, so server pages can use them.
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/Brand";
import { Icon } from "@/components/marks";

/** The one action: a pill and a round arrow beside it. */
export function Cta({ href, children, light = false, small = false, className = "" }: { href: string; children: ReactNode; light?: boolean; small?: boolean; className?: string }) {
  return (
    <Link href={href} className={`cta ${light ? "cta-light" : ""} ${small ? "cta-sm" : ""} ${className}`}>
      <span className="cta-pill">{children}</span>
      <span aria-hidden className="cta-nub">
        <Icon name="arrow" size={small ? 16 : 18} />
      </span>
    </Link>
  );
}

/** A quiet link with a sliding arrow. */
export function Go({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={`go ${className}`}>
      {children}
      <Icon name="arrow" size={16} />
    </a>
  );
}

/** A section marker: the FORGE mark and a short word. */
export function Label({ children, light = false, className = "" }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={`label ${light ? "label-light" : ""} ${className}`}>
      <BrandMark size={11} />
      {children}
    </p>
  );
}

/** A section opening: label and headline on the left, one short line and a link on the right. */
export function SectionHead({
  label,
  title,
  text,
  link,
  id,
  light = false,
}: {
  label: string;
  title: ReactNode;
  text?: ReactNode;
  link?: ReactNode;
  id?: string;
  light?: boolean;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[1.15fr_1fr] md:items-end md:gap-16">
      <div>
        <Label light={light}>{label}</Label>
        <h2 id={id} className={`headline mt-5 text-[2.5rem] sm:text-[3.4rem] lg:text-[3.9rem] ${light ? "text-white" : "text-ink"}`}>
          {title}
        </h2>
      </div>
      {(text || link) && (
        <div className="md:pb-2">
          {text && <p className={`max-w-[26rem] text-[1.05rem] leading-relaxed ${light ? "text-white/75" : "text-muted"}`}>{text}</p>}
          {link && <div className={`mt-3 ${light ? "text-[#ffb699]" : "text-rust"}`}>{link}</div>}
        </div>
      )}
    </div>
  );
}

/** The page opens like a forge door: the mark, then dark panels drop away left to right. CSS only. */
export function Intro() {
  return (
    <div aria-hidden className="intro">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="intro-col" style={{ ["--i" as string]: i }} />
      ))}
      <span className="intro-mark">
        <BrandMark size={52} />
      </span>
    </div>
  );
}
