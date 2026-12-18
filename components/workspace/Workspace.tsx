"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/marks";
import { useForge } from "@/components/ForgeClient";
import { DiscoverSection } from "./DiscoverSection";
import { AccountsSection } from "./AccountsSection";
import { RulebookSection } from "./RulebookSection";
import { RunSection } from "./RunSection";
import type { Project, Rule, Run, TestAccount } from "@/lib/types";

type StepState = "done" | "todo";

function StepIndex({ steps }: { steps: { id: string; label: string; state: StepState; note: string }[] }) {
  const [active, setActive] = useState(steps[0]?.id ?? "");
  useEffect(() => {
    const els = steps.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [steps]);
  return (
    <nav aria-label="Setup steps" className="lg:sticky lg:top-8">
      <ol className="flex gap-1 overflow-x-auto pb-2 lg:grid lg:gap-0 lg:overflow-visible lg:pb-0">
        {steps.map((s) => (
          <li key={s.id} className="shrink-0">
            <a
              href={`#${s.id}`}
              aria-current={active === s.id ? "step" : undefined}
              className={`flex min-h-11 items-start gap-3 rounded-sm px-3 py-2 lg:border-l-2 lg:rounded-none ${active === s.id ? "lg:border-ink" : "lg:border-line-soft"} hover:bg-sheet`}
            >
              <span className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full ${s.state === "done" ? "bg-pass text-white" : "border border-line text-transparent"}`}>
                <Icon name="check" size={13} />
              </span>
              <span>
                <span className={`block text-sm ${active === s.id ? "font-semibold text-ink" : "font-medium text-ink/85"}`}>{s.label}</span>
                <span className="hidden text-xs text-muted lg:block">{s.note}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Workspace({
  initialProject,
  initialAccounts,
  initialRules,
  runs,
  isNew,
  proofSlot,
}: {
  initialProject: Project;
  initialAccounts: TestAccount[];
  initialRules: Rule[];
  runs: Run[];
  isNew: boolean;
  proofSlot: ReactNode;
}) {
  const router = useRouter();
  const { href } = useForge();
  const [project, setProject] = useState(initialProject);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [rules, setRules] = useState(initialRules);
  const approved = rules.filter((r) => r.approved).length;
  const latest = runs[0];

  const steps: { id: string; label: string; state: StepState; note: string }[] = [
    { id: "app", label: "The live app", state: project.target_supabase_url ? "done" : "todo", note: project.target_supabase_url ? "Supabase project found" : "Not read yet" },
    { id: "accounts", label: "Test accounts", state: accounts.length ? "done" : "todo", note: accounts.length ? `${accounts.length} signed in` : "None yet" },
    { id: "rulebook", label: "Rulebook", state: approved ? "done" : "todo", note: rules.length ? `${approved} of ${rules.length} approved` : "No rules yet" },
    { id: "run", label: "Run the checks", state: latest && latest.status !== "running" ? "done" : "todo", note: latest ? `Last run ${latest.status === "passed" ? "passed" : latest.status === "failed" ? "failed" : latest.status}` : "Not run yet" },
    { id: "proof", label: "Proof Passport", state: "todo", note: "Send to the client" },
  ];

  return (
    <div>
      <Link href={href("/projects")} className="link text-sm text-muted">Client apps</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">{project.client_name}</h1>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-12">
        <StepIndex steps={steps} />
        <div className="grid min-w-0 gap-6">
          <DiscoverSection project={project} onProject={setProject} autoStart={isNew} />
          <AccountsSection project={project} accounts={accounts} onAccounts={(a) => { setAccounts(a); router.refresh(); }} />
          <RulebookSection project={project} accounts={accounts} rules={rules} onProject={setProject} onRules={setRules} />
          <RunSection projectId={project.id} runs={runs} approved={approved} accounts={accounts.length} />
          {proofSlot}
        </div>
      </div>
    </div>
  );
}
