// Server-side guard on AI-drafted rules (CLAUDE.md §6.1): every table, column and label must exist.
import type { RuleKind, TableInfo } from "./types";

export interface RuleDraft {
  plain_text: string;
  kind: RuleKind;
  table_name: string;
  owner_column: string;
  actor_label: string;
  other_label: string;
  allowed_roles: string[];
  assumption: string;
}

export interface Dropped {
  plain_text: string;
  reason: string;
}

function addNote(assumption: string, note: string): string {
  return assumption ? `${assumption} ${note}` : note;
}

export function validateRule(
  d: RuleDraft,
  tables: TableInfo[],
  accounts: { label: string; role: string }[],
): { ok: true; rule: RuleDraft } | { ok: false; reason: string } {
  const plain = d.plain_text.trim();
  if (!plain) return { ok: false, reason: "The rule has no wording." };
  const table = tables.find((t) => t.name === d.table_name);
  if (!table) return { ok: false, reason: `There's no table called "${d.table_name}".` };
  const labels = new Set(accounts.map((a) => a.label));
  const roles = new Set(accounts.map((a) => a.role));
  let assumption = d.assumption.trim();

  if (d.kind === "no_anonymous_read") {
    return { ok: true, rule: { ...d, plain_text: plain, owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption } };
  }
  if (!labels.has(d.actor_label)) return { ok: false, reason: `There's no test account called "${d.actor_label}".` };

  if (d.kind === "owner_only_read") {
    if (!d.owner_column) return { ok: false, reason: "The rule doesn't say which column holds the owner." };
    if (table.columns.length && !table.columns.includes(d.owner_column)) {
      return { ok: false, reason: `${d.table_name} has no column called "${d.owner_column}".` };
    }
    if (!labels.has(d.other_label)) return { ok: false, reason: `There's no test account called "${d.other_label}".` };
    if (d.other_label === d.actor_label) return { ok: false, reason: "The rule compares an account with itself." };
    if (!table.columns.length) assumption = addNote(assumption, `Assumed ${d.owner_column} holds the owner's user id.`);
    return { ok: true, rule: { ...d, plain_text: plain, allowed_roles: [], assumption } };
  }

  const allowed = [...new Set(d.allowed_roles.map((r) => r.trim()).filter(Boolean))];
  if (!allowed.length) return { ok: false, reason: "The rule doesn't say which roles may read." };
  const actor = accounts.find((a) => a.label === d.actor_label);
  if (actor && allowed.includes(actor.role)) {
    return { ok: false, reason: `${d.actor_label} has a role the rule allows, so it can't test the rule.` };
  }
  const unknown = allowed.filter((r) => !roles.has(r));
  if (unknown.length) assumption = addNote(assumption, `No test account has the role ${unknown.join(", ")}.`);
  return { ok: true, rule: { ...d, plain_text: plain, owner_column: "", other_label: "", allowed_roles: allowed, assumption } };
}

export function validateDrafts(
  drafts: RuleDraft[],
  tables: TableInfo[],
  accounts: { label: string; role: string }[],
): { rules: RuleDraft[]; dropped: Dropped[] } {
  const rules: RuleDraft[] = [];
  const dropped: Dropped[] = [];
  for (const d of drafts) {
    const v = validateRule(d, tables, accounts);
    if (v.ok) rules.push(v.rule);
    else dropped.push({ plain_text: d.plain_text, reason: v.reason });
  }
  return { rules, dropped };
}
