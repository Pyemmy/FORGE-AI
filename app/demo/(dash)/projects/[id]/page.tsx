"use client";
import { useParams, useSearchParams } from "next/navigation";
import { Workspace } from "@/components/workspace/Workspace";
import { ProofSection } from "@/components/workspace/ProofSection";
import { DemoLoading } from "@/components/demo/DemoShell";
import { DemoMissing } from "@/components/demo/DemoMissing";
import { useWorld } from "@/lib/demo/store";
import { projectStatusFor, rulesOf } from "@/lib/demo/world";

export default function DemoProjectPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get("new") === "1";
  const w = useWorld();
  if (!w) return <DemoLoading />;
  const project = w.projects.find((p) => p.id === id);
  if (!project) return <DemoMissing what="This client app" />;
  const runs = w.runs.filter((r) => r.project_id === id).sort((a, b) => b.started_at.localeCompare(a.started_at)).slice(0, 6);
  const status = projectStatusFor(w, id, Date.now());
  return (
    <Workspace
      key={project.id}
      initialProject={project}
      initialAccounts={w.accounts.filter((a) => a.project_id === id)}
      initialRules={rulesOf(w, id)}
      runs={runs}
      isNew={isNew}
      proofSlot={
        <ProofSection base="/demo" proof={status.proof} status={status.status} reason={status.live?.reason ?? ""} origin={window.location.origin} />
      }
    />
  );
}
