import { listProjects } from "@/lib/data";
import { projectStatus } from "@/lib/status";
import { ProjectsView } from "@/components/ProjectsView";
import type { ProjectStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Client apps" };

export default async function ProjectsPage() {
  const projects = await listProjects();
  const rows = await Promise.all(
    projects.map(async (p) => {
      const s = await projectStatus(p).catch(() => ({ status: "unreachable" as ProjectStatus, proof: null, live: null }));
      return { p, ...s };
    }),
  );
  return <ProjectsView rows={rows} />;
}
