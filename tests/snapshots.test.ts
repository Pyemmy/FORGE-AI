import { test } from "node:test";
import assert from "node:assert/strict";
import { rulesForRun } from "../lib/snapshots";
import type { Result, Rule } from "../lib/types";

const rule = (id: string, over: Partial<Rule> = {}): Rule => ({
  id, project_id: "p", plain_text: `Rule ${id}`, kind: "no_anonymous_read", table_name: "children",
  owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption: "", approved: true, position: 0, ...over,
});
const result = (rule_id: string, rule_snapshot?: Rule | null): Result => ({
  id: `result-${rule_id}`, run_id: "run", rule_id, outcome: "pass",
  evidence: { actor: "", request: "", expected: "", observed: "", columns: [], sample: null, release: "", at: "", ms: 0 },
  impact: "", fix_prompt: "", explain_status: "none", created_at: "", rule_snapshot,
});
const texts = (rules: Rule[]) => rules.map((r) => r.plain_text);

test("the snapshot's wording wins over a later edit", () => {
  const out = rulesForRun([rule("a", { plain_text: "Edited" })], [result("a", rule("a", { plain_text: "As tested" }))]);
  assert.deepEqual(texts(out), ["As tested"]);
});

test("a deleted or archived rule still appears through its snapshot", () => {
  const archived = rule("b", { approved: false, archived_at: "2026-12-18T00:00:00Z" });
  const out = rulesForRun([archived], [result("a", rule("a")), result("b", rule("b"))]);
  assert.deepEqual(texts(out), ["Rule a", "Rule b"]);
  assert.equal(out[1]?.approved, true);
});

test("a result without a snapshot falls back to the current rule", () => {
  assert.deepEqual(texts(rulesForRun([rule("a")], [result("a", null), result("gone")])), ["Rule a"]);
});

test("a rule still waiting is added; archived and unapproved ones are not", () => {
  const current = [
    rule("a"), rule("waiting", { position: 1 }),
    rule("archived", { archived_at: "2026-12-18T00:00:00Z" }), rule("draft", { approved: false }),
  ];
  assert.deepEqual(texts(rulesForRun(current, [result("a", rule("a"))])), ["Rule a", "Rule waiting"]);
});

test("order is position, then id; the first result for a rule wins", () => {
  const results = [
    result("c", rule("c", { position: 1 })), result("b", rule("b", { position: 1 })),
    result("a", rule("a", { position: 2, plain_text: "Proof run" })), result("a", rule("a", { position: 0, plain_text: "Later run" })),
  ];
  assert.deepEqual(texts(rulesForRun([], results)), ["Rule b", "Rule c", "Proof run"]);
});
