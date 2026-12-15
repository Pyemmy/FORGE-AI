"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/marks";
import { resetWorld, updateWorld, useWorld } from "@/lib/demo/store";
import { fingerprintOf } from "@/lib/demo/world";

/**
 * The presenter's side of the demo: what the freelancer would do in Lovable and the
 * Supabase SQL editor (CLAUDE.md §11), done with one click. FORGE's screens never
 * read these switches; they only see what the simulated app returns.
 */
export function DemoDock() {
  const w = useWorld();
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!said) return;
    const t = setTimeout(() => setSaid(""), 6000);
    return () => clearTimeout(t);
  }, [said]);

  if (!w) return null;
  const release = fingerprintOf(w.release);

  const setFlaw = (flaw: boolean) => {
    if (flaw === w.flaw) return;
    updateWorld((x) => {
      x.flaw = flaw;
    });
    setSaid(flaw ? "Flaw planted: any signed-in user can now read tutor notes." : "Fix applied: only tutors can read tutor notes.");
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 print:hidden">
      {open && (
        <section
          id={panelId}
          aria-label="Demo controls"
          className="mb-3 w-[min(22rem,calc(100vw-2rem))] rounded-lg bg-ink p-5 text-board-text shadow-[0_18px_40px_-12px_rgba(15,27,45,0.55)]"
        >
          <h2 className="font-display text-lg font-semibold text-white">Brightpath, behind the scenes</h2>
          <p className="mt-1 text-sm text-board-muted">What the freelancer changes in Lovable and Supabase. FORGE only sees the result.</p>

          <fieldset className="mt-5">
            <legend className="text-sm font-medium text-white">Who can read tutor notes</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <FlawOption
                checked={w.flaw}
                onSelect={() => setFlaw(true)}
                title="Flaw planted"
                text="Any signed-in user"
                tone="fail"
              />
              <FlawOption checked={!w.flaw} onSelect={() => setFlaw(false)} title="Fixed" text="Tutors only" tone="pass" />
            </div>
          </fieldset>

          <div className="mt-5 border-t border-board-line pt-5">
            <p className="text-sm font-medium text-white">Live release</p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="hash text-base text-white">{release}</span>
              <button
                type="button"
                className="btn min-h-10 border border-board-line px-3 text-sm text-white hover:border-white"
                onClick={() => {
                  updateWorld((x) => {
                    x.release += 1;
                  });
                  setSaid(`Release ${fingerprintOf(w.release + 1)} published. Older Passports are now out of date.`);
                }}
              >
                Publish a new release
              </button>
            </div>
          </div>

          <p aria-live="polite" className="mt-4 min-h-5 text-sm text-board-muted">{said}</p>

          <div className="mt-2 flex items-center justify-between gap-3 border-t border-board-line pt-4">
            <button
              type="button"
              className="text-sm text-board-muted underline underline-offset-2 hover:text-white"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  return;
                }
                resetWorld();
                setConfirmReset(false);
                setSaid("The demo is back to the start.");
                window.location.assign("/demo");
              }}
              onBlur={() => setConfirmReset(false)}
            >
              {confirmReset ? "Click again to clear everything" : "Start the demo again"}
            </button>
            <span className="text-xs text-board-muted">Esc closes</span>
          </div>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-ink py-2 pl-3 pr-4 text-sm font-medium text-white shadow-[0_10px_24px_-10px_rgba(15,27,45,0.6)] hover:bg-ink-2"
      >
        <span
          aria-hidden
          className={`h-2.5 w-2.5 rounded-full ${w.flaw ? "bg-board-fail" : "bg-board-pass"}`}
        />
        Demo controls
        <span className="sr-only">{w.flaw ? ", flaw planted" : ", fix applied"}</span>
        <Icon name="chevron" size={16} className={`transition-transform motion-reduce:transition-none ${open ? "-rotate-90" : "rotate-0"}`} />
      </button>
    </div>
  );
}

function FlawOption({ checked, onSelect, title, text, tone }: { checked: boolean; onSelect: () => void; title: string; text: string; tone: "pass" | "fail" }) {
  const on = tone === "fail" ? "border-board-fail" : "border-board-pass";
  const mark = tone === "fail" ? "text-board-fail" : "text-board-pass";
  return (
    <label
      className={`flex min-h-16 cursor-pointer flex-col justify-center rounded-md border px-3 py-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus ${checked ? `${on} bg-ink-2` : "border-board-line hover:border-board-muted"}`}
    >
      <input type="radio" name="demo-flaw" className="sr-only" checked={checked} onChange={onSelect} />
      <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
        {checked && <Icon name={tone === "fail" ? "cross" : "check"} size={15} className={mark} />}
        {title}
      </span>
      <span className="text-xs text-board-muted">{text}</span>
    </label>
  );
}
