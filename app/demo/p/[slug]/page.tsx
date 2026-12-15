"use client";
import { useParams } from "next/navigation";
import { PassportView } from "@/components/PassportView";
import { DemoLoading } from "@/components/demo/DemoShell";
import { DemoMissing } from "@/components/demo/DemoMissing";
import { useWorld } from "@/lib/demo/store";
import { liveStatusFor } from "@/lib/demo/world";

export default function DemoPassportPage() {
  const { slug } = useParams<{ slug: string }>();
  const w = useWorld();
  if (!w) return <DemoLoading />;
  const proof = w.proofs.find((p) => p.slug === slug);
  const project = proof && w.projects.find((p) => p.id === proof.project_id);
  const run = proof && w.runs.find((r) => r.id === proof.run_id);
  if (!proof || !project || !run) return <DemoMissing what="This Proof Passport" />;
  const live = liveStatusFor(w, proof, Date.now());
  const brokenRuleIds =
    live.status === "broken" && live.brokenRun
      ? w.results.filter((r) => r.run_id === live.brokenRun?.id && r.outcome === "fail").map((r) => r.rule_id)
      : [];
  return (
    <PassportView
      project={project}
      proof={proof}
      run={run}
      results={w.results.filter((r) => r.run_id === run.id)}
      rules={w.rules.filter((r) => r.project_id === project.id)}
      accounts={w.accounts.filter((a) => a.project_id === project.id)}
      live={live}
      brokenRuleIds={brokenRuleIds}
      showReverify
      base="/demo"
    />
  );
}
