// Day-1 deliverable (CLAUDE.md §12): the three rule kinds as a script that prints results.
// Runs the same engine as the app, without FORGE's database.
//
//   BRIGHTPATH_APP_URL=https://brightpath.lovable.app \
//   BRIGHTPATH_PASSWORD=... npm run check:brightpath
//
// Optional: BRIGHTPATH_PARENT_A / _PARENT_B / _TUTOR (emails). Local: FORGE_ALLOW_LOCAL_TARGETS=1.
import { discover } from "../lib/discover";
import { openTarget } from "../lib/target";
import { runRule } from "../lib/checks";
import type { Rule } from "../lib/types";

const appUrl = process.env.BRIGHTPATH_APP_URL ?? "http://127.0.0.1:4173/";
const password = process.env.BRIGHTPATH_PASSWORD ?? "brightpath-demo-2026";
const accounts = [
  { label: "Parent A", role: "parent", email: process.env.BRIGHTPATH_PARENT_A ?? "parent.a@brightpath.test", password },
  { label: "Parent B", role: "parent", email: process.env.BRIGHTPATH_PARENT_B ?? "parent.b@brightpath.test", password },
  { label: "Tutor", role: "tutor", email: process.env.BRIGHTPATH_TUTOR ?? "tutor@brightpath.test", password },
];

const base = { id: "", project_id: "", owner_column: "", actor_label: "", other_label: "", allowed_roles: [] as string[], assumption: "", approved: true, position: 0 };
const rules: Rule[] = [
  { ...base, id: "1", plain_text: "Strangers can't read tutor notes", kind: "no_anonymous_read", table_name: "tutor_notes" },
  { ...base, id: "2", plain_text: "Strangers can't read children's records", kind: "no_anonymous_read", table_name: "children" },
  { ...base, id: "3", plain_text: "A parent sees only their own children", kind: "owner_only_read", table_name: "children", owner_column: "parent_id", actor_label: "Parent A", other_label: "Parent B" },
  { ...base, id: "4", plain_text: "Tutor notes are visible to tutors only", kind: "role_only_read", table_name: "tutor_notes", allowed_roles: ["tutor"], actor_label: "Parent A" },
  { ...base, id: "5", plain_text: "A parent can't read another parent's profile", kind: "owner_only_read", table_name: "profiles", owner_column: "id", actor_label: "Parent A", other_label: "Parent B" },
];

async function main() {
  const found = await discover(appUrl);
  console.log(`Release ${found.fingerprint} · ${found.assets.length} assets · Supabase ${found.supabaseUrl ?? "not found"}`);
  console.log(`Public key: ${found.publicKeyKind ?? "not found"} · Secrets: ${found.secrets.length ? found.secrets.map((s) => `${s.type} in ${s.file}`).join(", ") : "none"}`);
  console.log(`Tables: ${found.tables?.map((t) => t.name).join(", ") ?? found.tablesNote}\n`);
  if (!found.supabaseUrl || !found.publicKey) process.exit(2);

  const target = await openTarget(found.supabaseUrl, found.publicKey, accounts);
  for (const a of target.accounts) console.log(`${a.label.padEnd(9)} ${a.userId ? "signed in" : `sign-in failed: ${a.signInError}`}`);
  console.log("");
  for (const rule of rules) {
    const r = await runRule(rule, target.accounts, target.query, found.fingerprint);
    const mark = { pass: "PASS ", fail: "FAIL ", inconclusive: "INCON", error: "ERROR" }[r.outcome];
    console.log(`${mark}  ${rule.plain_text}`);
    console.log(`       ${r.evidence.actor}: ${r.evidence.request || "-"} → expected ${r.evidence.expected || "-"}, got ${r.evidence.observed}${r.evidence.message ? ` (${r.evidence.message})` : ""}`);
    if (r.evidence.sample) console.log(`       sample: ${JSON.stringify(r.evidence.sample)}`);
    if (r.evidence.control) console.log(`       control: ${r.evidence.control}`);
  }
  await target.close();
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
