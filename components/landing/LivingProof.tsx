"use client";
import { useRef, useState } from "react";
import { Icon } from "@/components/marks";
import { Stamp } from "@/components/Stamp";
import { BrandMark } from "@/components/Brand";
import { RELEASES } from "./content";
import { sleep } from "./hooks";

type Stage = "current" | "out_of_date" | "checking" | "broken" | "fixed";

const STATUS = {
  current: { word: "Current", cls: "text-pass", soft: "bg-pass-soft", line: "The live app is the release that was tested." },
  out_of_date: { word: "Out of date", cls: "text-stale", soft: "bg-stale-soft", line: "A new release went live after this proof. It hasn't been checked." },
  broken: { word: "Broken", cls: "text-fail", soft: "bg-fail-soft", line: "A rule failed on the release that's live now." },
} as const;

const DEFS = [
  { key: "current", word: "Current", text: "The app the client opens is the exact release FORGE tested." },
  { key: "out_of_date", word: "Out of date", text: "The app changed since the proof. Nothing is claimed about the new release until it's checked." },
  { key: "broken", word: "Broken", text: "A check on the live release failed after the proof was issued. The client sees which rule." },
] as const;

/** The Living Proof, played by hand: the visitor ships a release and re-verifies it. */
export function LivingProof() {
  const [stage, setStage] = useState<Stage>("current");
  const [log, setLog] = useState<{ t: string; text: string }[]>([{ t: "16 Dec, 14:02", text: `Proof issued for release ${RELEASES[0]}` }]);
  const busy = useRef(false);

  const shown: keyof typeof STATUS = stage === "checking" ? "out_of_date" : stage === "fixed" ? "current" : stage;
  const live = stage === "current" ? RELEASES[0] : RELEASES[1];
  const proved = stage === "fixed" ? RELEASES[1] : RELEASES[0];
  const s = STATUS[shown];

  const act = async () => {
    if (busy.current) return;
    if (stage === "current") {
      setStage("out_of_date");
      setLog((l) => [...l, { t: "30 Dec, 09:12", text: `New release ${RELEASES[1]} published from Lovable` }]);
    } else if (stage === "out_of_date") {
      busy.current = true;
      setStage("checking");
      await sleep(1400);
      setStage("broken");
      setLog((l) => [...l, { t: "30 Dec, 09:14", text: "Re-verified: “Tutor notes are visible to tutors only” failed" }]);
      busy.current = false;
    } else if (stage === "broken") {
      busy.current = true;
      setStage("checking");
      await sleep(1400);
      setStage("fixed");
      setLog((l) => [...l, { t: "30 Dec, 09:31", text: `Fix applied. 6 of 6 rules held. New proof for ${RELEASES[1]}` }]);
      busy.current = false;
    } else if (stage === "fixed") {
      setStage("current");
      setLog([{ t: "16 Dec, 14:02", text: `Proof issued for release ${RELEASES[0]}` }]);
    }
  };

  const label =
    stage === "current" ? "Ship a new release"
    : stage === "out_of_date" ? "Re-verify the new release"
    : stage === "checking" ? "Checking the live app…"
    : stage === "broken" ? "Apply the fix and re-verify"
    : "Start the story again";

  return (
    <section id="living-proof" aria-labelledby="lp-title" className="scroll-mt-24 px-2 sm:px-4">
      <div className="dots-dark mx-auto max-w-[1400px] overflow-hidden rounded-[32px] bg-ink px-5 py-20 text-board-text sm:rounded-[44px] sm:px-10 sm:py-28">
        <div className="mx-auto grid max-w-[1180px] gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-20">
          <div>
            <h2 id="lp-title" className="display text-[2.6rem] text-paper sm:text-[4rem]">
              A proof that notices when the app changes
            </h2>
            <p className="mt-6 max-w-xl text-lg text-board-muted">
              A screenshot is true for a day. The Passport checks the live app every time the client opens it, so it never vouches for a release nobody tested.
            </p>
            <dl className="mt-10 grid gap-1">
              {DEFS.map((d) => {
                const on = shown === d.key;
                return (
                  <div key={d.key} className={`rounded-2xl px-5 py-4 transition-colors duration-300 ${on ? "bg-board-raise" : ""}`}>
                    <dt className={`flex items-center gap-2 font-semibold transition-colors duration-300 ${on ? "text-paper" : "text-board-muted"}`}>
                      <span
                        aria-hidden
                        className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                          on ? (d.key === "current" ? "bg-board-pass" : d.key === "broken" ? "bg-board-fail" : "bg-paper") : "bg-board-line"
                        }`}
                      />
                      {d.word}
                    </dt>
                    <dd className="mt-1 pl-4 text-sm text-board-muted">{d.text}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="mx-auto w-full max-w-[26rem]">
            {/* The client's phone */}
            <div className="rounded-[2.4rem] bg-board-raise p-2.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
              <div className="overflow-hidden rounded-[2rem] bg-paper text-ink">
                <div className="px-5 pb-6 pt-5">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    <BrandMark size={13} className="text-accent" /> Proof Passport
                  </p>
                  <p className="display mt-3 text-[1.7rem]">Brightpath Tutors</p>
                  <p className="mt-1 text-sm text-muted">Issued by Ade Studio</p>

                  <div aria-live="polite" className={`mt-5 rounded-2xl px-4 py-4 transition-colors duration-500 ${s.soft}`}>
                    <div className="flex items-center gap-4">
                      <div key={shown + proved} className="shrink-0">
                        <Stamp status={shown} release={proved} date={stage === "fixed" ? "30 Dec 2026" : "16 Dec 2026"} size={92} />
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xl font-semibold ${s.cls}`}>{stage === "checking" ? "Checking…" : s.word}</p>
                        <p className="mt-1 text-sm leading-snug text-ink/80">{stage === "checking" ? "Running every rule against the live release." : s.line}</p>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-xl bg-paper-2 px-3 py-2.5">
                      <dt className="text-xs text-muted">Release tested</dt>
                      <dd className="hash mt-0.5">{proved}</dd>
                    </div>
                    <div className="rounded-xl bg-paper-2 px-3 py-2.5">
                      <dt className="text-xs text-muted">Live right now</dt>
                      <dd key={live} className={`hash fade-in mt-0.5 ${live !== proved ? "font-semibold text-ink" : ""}`}>{live}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void act()}
              disabled={stage === "checking"}
              className="btn btn-on-dark mt-6 w-full rounded-2xl text-base disabled:opacity-80"
            >
              {stage === "checking" ? (
                <span aria-hidden className="spin block h-4 w-4 rounded-full border-2 border-line border-t-ink" />
              ) : (
                <Icon name={stage === "fixed" ? "refresh" : stage === "current" ? "send" : "refresh"} size={17} />
              )}
              {label}
            </button>

            <ol aria-label="What happened" className="mt-6 grid gap-2">
              {log.map((e) => (
                <li key={e.t + e.text} className="rise-in flex gap-3 text-sm">
                  <span className="hash shrink-0 pt-px text-[0.72rem] text-board-wait">{e.t}</span>
                  <span className="text-board-muted">{e.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
