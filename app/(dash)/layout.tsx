import { Brand } from "@/components/Brand";
import { LockButton } from "@/components/LockButton";
import { NavLink } from "@/components/NavLink";

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-sheet focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="border-b border-line-soft bg-paper/95">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-4 sm:px-8">
          <Brand href="/projects" />
          <nav aria-label="Main" className="flex items-center gap-2">
            <NavLink href="/projects">Client apps</NavLink>
          </nav>
          <div className="ml-auto">
            <LockButton />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[1240px] px-4 pb-24 pt-10 sm:px-8 sm:pt-14">
        {children}
      </main>
    </div>
  );
}
