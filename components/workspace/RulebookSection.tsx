"use client";
import { useForge } from "@/components/ForgeClient";
import { useState } from "react";
import { Button, ErrorNote} from "@/components/ui";
import { Icon, Spinner } from "@/components/marks";
import { Section } from "./Section";
import { KIND_LABEL, type Project, type Rule, type RuleKind, type TestAccount } from "@/lib/types";

interface Dropped {
  plain_text: string;
  reason: string;
}

type Draft = Pick<Rule, "plain_text" | "kind" | "table_name" | "owner_column" | "actor_label" | "other_label" | "allowed_roles">;

function technicalLine(r: Draft): string {
  if (r.kind === "no_anonymous_read") return `A visitor who isn't signed in reads ${r.table_name}. Expect 0 rows.`;
  if (r.kind === "owner_only_read")
    return `Signed in as ${r.actor_label}, read ${r.table_name} rows where ${r.owner_column} is ${r.other_label}. Expect 0 rows.`;
  return `Signed in as ${r.actor_label}, read ${r.table_name}. Expect 0 rows; only ${r.allowed_roles.join(" or ")} may read it.`;
}

function RuleFields({
  value,
  onChange,
  project,
  accounts,
  idPrefix,
}: {
  value: Draft;
  onChange: (d: Draft) => void;
  project: Project;
  accounts: TestAccount[];
  idPrefix: string;
}) {
  const table = project.tables.find((t) => t.name === value.table_name);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => onChange({ ...value, [k]: v });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-text`} className="field-label">The promise, as the client reads it</label>
        <input id={`${idPrefix}-text`} className="input" maxLength={160} value={value.plain_text} onChange={(e) => set("plain_text", e.target.value)} required />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-kind`} className="field-label">Kind of check</label>
        <select id={`${idPrefix}-kind`} className="input" value={value.kind} onChange={(e) => set("kind", e.target.value as RuleKind)}>
          {(Object.keys(KIND_LABEL) as RuleKind[]).map((k) => (
            <option key={k} value={k}>{KIND_LABEL[k]}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-table`} className="field-label">Table</label>
        <select id={`${idPrefix}-table`} className="input" value={value.table_name} onChange={(e) => set("table_name", e.target.value)} required>
          <option value="">Choose a table</option>
          {project.tables.map((t) => (
            <option key={t.name} value={t.name}>{t.name}</option>
          ))}
        </select>
      </div>
      {value.kind !== "no_anonymous_read" && (
        <div>
          <label htmlFor={`${idPrefix}-actor`} className="field-label">{value.kind === "role_only_read" ? "Try as (someone who shouldn't see it)" : "Try as"}</label>
          <select id={`${idPrefix}-actor`} className="input" value={value.actor_label} onChange={(e) => set("actor_label", e.target.value)} required>
            <option value="">Choose an account</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.label}>{a.label} ({a.role})</option>
            ))}
          </select>
        </div>
      )}
      {value.kind === "owner_only_read" && (
        <>
          <div>
            <label htmlFor={`${idPrefix}-other`} className="field-label">Whose rows to look for</label>
            <select id={`${idPrefix}-other`} className="input" value={value.other_label} onChange={(e) => set("other_label", e.target.value)} required>
              <option value="">Choose an account</option>
              {accounts.filter((a) => a.label !== value.actor_label).map((a) => (
                <option key={a.id} value={a.label}>{a.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-col`} className="field-label">Column that holds the owner</label>
            {table?.columns.length ? (
              <select id={`${idPrefix}-col`} className="input" value={value.owner_column} onChange={(e) => set("owner_column", e.target.value)} required>
                <option value="">Choose a column</option>
                {table.columns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            ) : (
              <input id={`${idPrefix}-col`} className="input hash" value={value.owner_column} onChange={(e) => set("owner_column", e.target.value)} required />
            )}
          </div>
        </>
      )}
      {value.kind === "role_only_read" && (
        <div>
          <label htmlFor={`${idPrefix}-roles`} className="field-label">Roles allowed to read</label>
          <input
            id={`${idPrefix}-roles`}
            className="input"
            value={value.allowed_roles.join(", ")}
            onChange={(e) => set("allowed_roles", e.target.value.split(",").map((r) => r.trim()).filter(Boolean))}
            placeholder="tutor"
            autoCapitalize="none"
            required
          />
          <p className="field-hint">Separate roles with commas.</p>
        </div>
      )}
    </div>
  );
}

function RuleRow({
  rule,
  project,
  accounts,
  onSaved,
  onDeleted,
}: {
  rule: Rule;
  project: Project;
  accounts: TestAccount[];
  onSaved: (r: Rule) => void;
  onDeleted: (id: string) => void;
}) {
  const { api } = useForge();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(rule);
  const [busy, setBusy] = useState<"" | "save" | "approve" | "delete">("");
  const [error, setError] = useState("");

  async function patch(body: Partial<Rule>, kind: "save" | "approve") {
    setBusy(kind);
    setError("");
    try {
      const { rule: saved } = await api<{ rule: Rule }>(`/api/rules/${rule.id}`, { method: "PATCH", json: body });
      onSaved(saved);
      if (kind === "save") setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the rule.");
    } finally {
      setBusy("");
    }
  }

  return (
    <li className="row-resolve border-b border-line-soft py-5 last:border-0">
      <div className="flex items-start gap-4">
        <label className="mt-1 inline-flex min-h-11 min-w-11 -translate-y-2.5 items-center justify-center" title={rule.approved ? "Approved" : "Approve this rule"}>
          <input
            type="checkbox"
            className="h-5 w-5 accent-[var(--color-ink)]"
            checked={rule.approved}
            disabled={busy !== ""}
            onChange={(e) => patch({ approved: e.target.checked }, "approve")}
            aria-label={`Approve: ${rule.plain_text}`}
          />
        </label>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void patch(draft, "save");
              }}
            >
              <RuleFields value={draft} onChange={setDraft} project={project} accounts={accounts} idPrefix={`r-${rule.id}`} />
              <ErrorNote>{error}</ErrorNote>
              <div className="mt-5 flex gap-2">
                <Button type="submit" busy={busy === "save"} busyLabel="Saving…">Save rule</Button>
                <Button type="button" variant="quiet" onClick={() => { setDraft(rule); setEditing(false); setError(""); }}>Cancel</Button>
              </div>
            </form>
          ) : (
            <>
              <p className={`font-display text-xl leading-snug ${rule.approved ? "" : "text-ink/80"}`}>{rule.plain_text}</p>
              <p className="mt-1.5 text-sm text-muted">
                {KIND_LABEL[rule.kind]}. {technicalLine(rule)}
              </p>
              {rule.assumption && (
                <p className="mt-2.5 inline-flex items-start gap-2 rounded-sm bg-note-soft px-3 py-1.5 text-sm text-note">
                  <Icon name="alert" size={15} className="mt-0.5" />
                  <span><span className="font-medium">Assumed:</span> {rule.assumption}</span>
                </p>
              )}
              <ErrorNote>{error}</ErrorNote>
            </>
          )}
        </div>
        {!editing && (
          <div className="flex shrink-0 gap-1">
            <Button type="button" variant="quiet" onClick={() => setEditing(true)}>Edit</Button>
            <Button
              type="button"
              variant="danger-quiet"
              busy={busy === "delete"}
              busyLabel="Deleting…"
              aria-label={`Delete: ${rule.plain_text}`}
              onClick={async () => {
                setBusy("delete");
                try {
                  await api(`/api/rules/${rule.id}`, { method: "DELETE" });
                  onDeleted(rule.id);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Couldn't delete the rule.");
                  setBusy("");
                }
              }}
            >
              Delete
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}

export function RulebookSection({
  project,
  accounts,
  rules,
  onProject,
  onRules,
}: {
  project: Project;
  accounts: TestAccount[];
  rules: Rule[];
  onProject: (p: Project) => void;
  onRules: (r: Rule[]) => void;
}) {
  const { api } = useForge();
  const [brief, setBrief] = useState(project.brief);
  const [savingBrief, setSavingBrief] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState("");
  const [dropped, setDropped] = useState<Dropped[]>([]);
  const [adding, setAdding] = useState(false);
  const [newRule, setNewRule] = useState<Draft>({ plain_text: "", kind: "role_only_read", table_name: "", owner_column: "", actor_label: "", other_label: "", allowed_roles: [] });
  const [addBusy, setAddBusy] = useState(false);
  const [addError, setAddError] = useState("");

  const briefChanged = brief !== project.brief;
  const approved = rules.filter((r) => r.approved).length;
  const canDraft = !!brief.trim() && project.tables.length > 0 && accounts.length > 0;
  const blocker = !brief.trim()
    ? "Paste the client's brief first."
    : project.tables.length === 0
      ? "FORGE needs the app's tables. Read the app or type them in above."
      : accounts.length === 0
        ? "Add the test accounts first, so the rules can say who tries what."
        : "";

  async function saveBrief() {
    setSavingBrief(true);
    try {
      const { project: p } = await api<{ project: Project }>(`/api/projects/${project.id}`, { method: "PATCH", json: { brief } });
      onProject(p);
    } finally {
      setSavingBrief(false);
    }
  }

  return (
    <Section
      id="rulebook"
      title="Rulebook"
      intro="FORGE AI turns the brief into rules in plain English. Nothing is tested until you approve it. Pass and fail always come from real requests, never from the AI."
    >
      <div>
        <label htmlFor="brief-edit" className="field-label">The client&rsquo;s brief</label>
        <textarea id="brief-edit" className="input min-h-36" value={brief} onChange={(e) => setBrief(e.target.value)} />
        {briefChanged && (
          <Button type="button" variant="secondary" className="mt-3" busy={savingBrief} busyLabel="Saving…" onClick={saveBrief}>
            Save brief
          </Button>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button
          type="button"
          variant={rules.length ? "secondary" : "primary"}
          disabled={!canDraft}
          busy={drafting}
          busyLabel="Reading the brief and the tables…"
          onClick={async () => {
            setDrafting(true);
            setError("");
            setDropped([]);
            try {
              if (briefChanged) await saveBrief();
              const res = await api<{ rules: Rule[]; dropped: Dropped[] }>(`/api/projects/${project.id}/rules/draft`, { method: "POST" });
              onRules(res.rules);
              setDropped(res.dropped);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Couldn't draft the rules.");
            } finally {
              setDrafting(false);
            }
          }}
        >
          {rules.length ? "Draft again with AI" : "Draft rules with AI"}
        </Button>
        {blocker && <p className="text-sm text-muted">{blocker}</p>}
        {rules.length > 0 && !blocker && (
          <p className="text-sm text-muted">Drafting again replaces the rules you haven&rsquo;t approved.</p>
        )}
      </div>
      <ErrorNote>{error}</ErrorNote>

      {drafting && rules.length === 0 && (
        <p className="mt-6 flex items-center gap-3 text-muted" role="status">
          <Spinner /> FORGE AI is reading the brief against {project.tables.length} tables and {accounts.length} test accounts.
        </p>
      )}

      {rules.length > 0 && (
        <>
          <div className="mt-9 flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-medium tabular" aria-live="polite">
              {approved} of {rules.length} rules approved
            </p>
            {approved < rules.length && (
              <Button
                type="button"
                variant="quiet"
                busy={approving}
                busyLabel="Approving…"
                onClick={async () => {
                  setApproving(true);
                  try {
                    const saved = await Promise.all(
                      rules.filter((r) => !r.approved).map((r) => api<{ rule: Rule }>(`/api/rules/${r.id}`, { method: "PATCH", json: { approved: true } })),
                    );
                    onRules(rules.map((r) => saved.find((s) => s.rule.id === r.id)?.rule ?? r));
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Couldn't approve the rules.");
                  } finally {
                    setApproving(false);
                  }
                }}
              >
                Approve all {rules.length - approved}
              </Button>
            )}
          </div>
          <ul className="mt-2">
            {rules.map((r) => (
              <RuleRow
                key={r.id}
                rule={r}
                project={project}
                accounts={accounts}
                onSaved={(s) => onRules(rules.map((x) => (x.id === s.id ? s : x)))}
                onDeleted={(id) => onRules(rules.filter((x) => x.id !== id))}
              />
            ))}
          </ul>
        </>
      )}

      {dropped.length > 0 && (
        <div className="mt-5 rounded-md bg-paper px-4 py-3 text-sm">
          <p className="font-medium">FORGE left out {dropped.length === 1 ? "1 suggestion" : `${dropped.length} suggestions`} it couldn&rsquo;t test:</p>
          <ul className="mt-1.5 grid gap-1 text-muted">
            {dropped.map((d, i) => (
              <li key={i}>&ldquo;{d.plain_text}&rdquo;: {d.reason}</li>
            ))}
          </ul>
        </div>
      )}

      {project.tables.length > 0 && accounts.length > 0 && (
        <div className="mt-8">
          {!adding ? (
            <Button type="button" variant="quiet" onClick={() => setAdding(true)}>
              <Icon name="plus" size={16} /> Write a rule by hand
            </Button>
          ) : (
            <form
              className="rounded-md border border-line-soft px-5 py-5"
              onSubmit={async (e) => {
                e.preventDefault();
                setAddBusy(true);
                setAddError("");
                try {
                  const res = await api<{ rules: Rule[] }>(`/api/projects/${project.id}/rules`, { json: newRule });
                  onRules(res.rules);
                  setAdding(false);
                  setNewRule({ ...newRule, plain_text: "" });
                } catch (err) {
                  setAddError(err instanceof Error ? err.message : "Couldn't add the rule.");
                } finally {
                  setAddBusy(false);
                }
              }}
            >
              <h3 className="mb-5 text-xl">New rule</h3>
              <RuleFields value={newRule} onChange={setNewRule} project={project} accounts={accounts} idPrefix="new" />
              <ErrorNote>{addError}</ErrorNote>
              <div className="mt-5 flex gap-2">
                <Button type="submit" busy={addBusy} busyLabel="Adding…">Add and approve</Button>
                <Button type="button" variant="quiet" onClick={() => setAdding(false)}>Cancel</Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Section>
  );
}
