import { notFound } from "next/navigation";
import { getProject, getProofForRun, getResults, getRules, getRun } from "@/lib/data";
import { whyNoProof } from "@/lib/proofs";
import { RunBoard } from "@/components/RunBoard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Run" };

export default async function RunPage({ params }: PageProps<"/projects/[id]/runs/[runId]">) {
  const { id, runId } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^[0-9a-f-]{36}$/.test(runId)) notFound();
  const [project, run] = await Promise.all([getProject(id).catch(() => null), getRun(runId).catch(() => null)]);
  if (!project || !run || run.project_id !== project.id) notFound();
  const [rules, results, proof] = await Promise.all([getRules(id), getResults(runId), getProofForRun(runId)]);
  return (
    <RunBoard
      project={{ id: project.id, client_name: project.client_name, freelancer_name: project.freelancer_name }}
      rules={rules}
      initial={{ run, results, proof, whyNoProof: whyNoProof(run, results) }}
    />
  );
}
