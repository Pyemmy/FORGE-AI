"use client";
import { ProjectsView } from "@/components/ProjectsView";
import { DemoLoading } from "@/components/demo/DemoShell";
import { useWorld } from "@/lib/demo/store";
import { projectStatusFor } from "@/lib/demo/world";

export default function DemoProjectsPage() {
  const w = useWorld();
  if (!w) return <DemoLoading />;
  const now = Date.now();
  const rows = w.projects.map((p) => ({ p, ...projectStatusFor(w, p.id, now) }));
  return <ProjectsView rows={rows} base="/demo" />;
}
