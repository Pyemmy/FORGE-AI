"use client";
import { useForge } from "@/components/ForgeClient";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ErrorNote} from "@/components/ui";
import { Icon } from "@/components/marks";
import { Section } from "./Section";
import type { Run, RunStatus } from "@/lib/types";

const RUN_WORD: Record<RunStatus, { word: string; cls: string; icon: "check" | "cross" | "alert" | "clock" }> = {
  running: { word: "Running", cls: "text-muted", icon: "clock" },
  passed: { word: "All rules held", cls: "text-pass", icon: "check" },
  failed: { word: "A rule failed", cls: "text-fail", icon: "cross" },
  error: { word: "Couldn't finish", cls: "text-muted", icon: "alert" },
};

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function RunSection({ projectId, runs, approved, accounts }: { projectId: string; runs: Run[]; approved: number; accounts: number }) {
  const { api, href } = useForge();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const blocker = accounts === 0 ? "Add test accounts first." : approved === 0 ? "Approve at least one rule first." : "";

  return (
    <Section
      id="run"
      title="Run the checks"
      intro={`FORGE fingerprints the live release, signs in as each test account and tries every approved rule. It only reads.`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="button"
          disabled={!!blocker}
          busy={busy}
          busyLabel="Fingerprinting the release…"
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              const { run } = await api<{ run: Run }>(`/api/projects/${projectId}/runs`, { json: { reverify: false } });
              router.push(href(`/projects/${projectId}/runs/${run.id}`));
            } catch (e) {
              setError(e instanceof Error ? e.message : "Couldn't start the run.");
              setBusy(false);
            }
          }}
        >
          Run {approved || ""} {approved === 1 ? "check" : "checks"}
        </Button>
        {blocker && <p className="text-sm text-muted">{blocker}</p>}
      </div>
      <ErrorNote>{error}</ErrorNote>

      {runs.length > 0 && (
        <div className="mt-8">
          <h3 className="font-sans text-sm font-medium text-muted">Earlier runs</h3>
          <ul className="mt-2">
            {runs.map((r) => {
              const w = RUN_WORD[r.status];
              return (
                <li key={r.id} className="border-b border-line-soft last:border-0">
                  <Link href={href(`/projects/${projectId}/runs/${r.id}`)} className="group flex min-h-12 flex-wrap items-center gap-x-6 gap-y-1 py-2.5 hover:bg-paper/60">
                    <span className={`inline-flex w-40 items-center gap-1.5 font-medium ${w.cls}`}>
                      <Icon name={w.icon} size={17} /> {w.word}
                    </span>
                    <span className="text-sm text-muted">release <span className="hash text-ink">{r.release_fingerprint}</span></span>
                    <span className="text-sm text-muted tabular">{fmt.format(new Date(r.started_at))}</span>
                    <Icon name="chevron" size={16} className="ml-auto text-muted group-hover:text-ink" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Section>
  );
}
