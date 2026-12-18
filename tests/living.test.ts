import { test } from "node:test";
import assert from "node:assert/strict";
import { isStale, whyNoProof } from "../lib/living";
import { outOfTime } from "../lib/checks";
import type { Rule, Run } from "../lib/types";

const now = Date.parse("2026-12-18T12:00:00Z");
const ago = (ms: number) => new Date(now - ms).toISOString();

test("only a run still marked running after 3 minutes is stale", () => {
  assert.equal(isStale({ status: "running", started_at: ago(4 * 60_000) }, now), true);
  assert.equal(isStale({ status: "running", started_at: ago(60_000) }, now), false);
  assert.equal(isStale({ status: "passed", started_at: ago(60 * 60_000) }, now), false);
});

test("a rule FORGE had no time to check is an error and blocks a proof", () => {
  const rule: Rule = {
    id: "a", project_id: "p", plain_text: "Rule", kind: "no_anonymous_read", table_name: "children",
    owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption: "", approved: true, position: 0,
  };
  const r = outOfTime(rule, "abc");
  assert.equal(r.outcome, "error");
  assert.equal(r.evidence.observed, "not run");
  const run: Run = {
    id: "r", project_id: "p", release_fingerprint: "abc", status: "error", secrets_findings: [],
    auto_proof: false, error_message: "", started_at: ago(0), finished_at: ago(0),
  };
  assert.ok(whyNoProof(run, [{ outcome: "pass" }, r]));
});
