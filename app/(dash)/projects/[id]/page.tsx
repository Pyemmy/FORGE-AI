import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getAccounts, getProject, getRules, getRuns } from "@/lib/data";
import { NotFound } from "@/lib/http";
import { projectStatus } from "@/lib/status";
import { Workspace } from "@/components/workspace/Workspace";
import { ProofSection } from "@/components/workspace/ProofSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const p = await getProject(id).catch(() => null);
  return { title: p?.client_name ?? "Client app" };
}

export default async function ProjectPage({ params, searchParams }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const project = await getProject(id).catch((e: unknown) => {
    if (e instanceof NotFound) notFound();
    throw e;
  });
  const [accounts, rules, runs, status] = await Promise.all([getAccounts(id), getRules(id), getRuns(id, 6), projectStatus(project)]);
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`;
  return (
    <Workspace
      initialProject={project}
      initialAccounts={accounts}
      initialRules={rules}
      runs={runs}
      isNew={sp.new === "1"}
      proofSlot={<ProofSection proof={status.proof} status={status.status} reason={status.live?.reason ?? ""} origin={origin} />}
    />
  );
}
