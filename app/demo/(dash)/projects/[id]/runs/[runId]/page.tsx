"use client";
import { useParams } from "next/navigation";
import { RunBoard } from "@/components/RunBoard";
import { DemoLoading } from "@/components/demo/DemoShell";
import { DemoMissing } from "@/components/demo/DemoMissing";
import { useWorld } from "@/lib/demo/store";
import { rulesOf, runPayload } from "@/lib/demo/world";

export default function DemoRunPage() {
  const { id, runId } = useParams<{ id: string; runId: string }>();
  const w = useWorld();
  if (!w) return <DemoLoading />;
  const project = w.projects.find((p) => p.id === id);
  const run = w.runs.find((r) => r.id === runId && r.project_id === id);
  if (!project || !run) return <DemoMissing what="This run" />;
  return (
    <RunBoard
      key={run.id}
      project={{ id: project.id, client_name: project.client_name, freelancer_name: project.freelancer_name }}
      rules={rulesOf(w, id)}
      initial={runPayload(w, runId, Date.now())}
    />
  );
}
