"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const active = href === "/" ? path === "/" || path.startsWith("/projects") : path.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-sm px-2 text-sm font-medium ${active ? "text-ink underline decoration-2 underline-offset-[10px]" : "text-muted hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}
