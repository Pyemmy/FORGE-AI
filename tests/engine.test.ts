import { test } from "node:test";
import assert from "node:assert/strict";
import { extractAssetRefs, fingerprintAssets, scanText, hasVerifyToken, tablesFromOpenApi, assetPathFor } from "../lib/scan";
import { runRule, type AccountState, type QueryFn } from "../lib/checks";
import { validateRule } from "../lib/validateRules";
import { maskValue, maskRow } from "../lib/mask";
import type { Rule } from "../lib/types";

const jwt = (payload: object) =>
  `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.c2lnbmF0dXJlc2lnbmF0dXJl`;

test("fingerprint hashes sorted asset paths, not HTML", () => {
  const a = fingerprintAssets(["/assets/index-abc.js", "/assets/index-def.css"]);
  const b = fingerprintAssets(["/assets/index-def.css", "/assets/index-abc.js"]);
  assert.equal(a, b);
  assert.equal(a.length, 10);
  assert.notEqual(a, fingerprintAssets(["/assets/index-abd.js", "/assets/index-def.css"]));
});

test("extracts scripts, stylesheets and modulepreloads only", () => {
  const html = `<link rel="icon" href="/f.ico"><link rel="stylesheet" href="/assets/a.css">
    <link rel=modulepreload href=/assets/v.js><script type="module" crossorigin src="/assets/index-1.js"></script><script>inline()</script>`;
  assert.deepEqual(extractAssetRefs(html), ["/assets/a.css", "/assets/v.js", "/assets/index-1.js"]);
  const base = new URL("https://app.example.com/");
  assert.equal(assetPathFor("/assets/a.css?v=1", base), "/assets/a.css");
  assert.equal(assetPathFor("https://cdn.x.com/lib.js", base), "https://cdn.x.com/lib.js");
});

test("finds Supabase URL and anon key, flags service_role and other secrets", () => {
  const anon = jwt({ role: "anon", iss: "supabase" });
  const service = jwt({ role: "service_role", iss: "supabase" });
  const text = `const u="https://abcdefghijklmnopqrst.supabase.co";const k="${anon}";const s="${service}";
    const stripe="sk_live_abcdefghijklmnop"; const oai="sk-proj-AAAAAAAAAAAAAAAA"; const ant="sk-ant-api03-zzzzzzzzzzzz";`;
  const r = scanText(text, "/assets/index.js", false);
  assert.deepEqual(r.supabaseUrls, ["https://abcdefghijklmnopqrst.supabase.co"]);
  assert.deepEqual(r.anonKeys, [anon]);
  const types = r.secrets.map((s) => s.type).sort();
  assert.deepEqual(types, ["Anthropic API key", "OpenAI project key", "Stripe live secret key", "Supabase service_role key"]);
  for (const s of r.secrets) assert.match(s.preview, /^.{6}•••$/);
  assert.ok(!JSON.stringify(r.secrets).includes("abcdefghijklmnop"), "full secret must never be stored");
});

test("local URLs are only accepted when allowed", () => {
  assert.deepEqual(scanText(`x="http://127.0.0.1:55321"`, "f", false).supabaseUrls, []);
  assert.deepEqual(scanText(`x="http://127.0.0.1:55321"`, "f", true).supabaseUrls, ["http://127.0.0.1:55321"]);
});

test("publishable keys are found and are not secrets", () => {
  const r = scanText(`k="sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"`, "f", false);
  assert.equal(r.publishableKeys.length, 1);
  assert.equal(r.secrets.length, 0);
});

test("verify token meta tag", () => {
  assert.ok(hasVerifyToken(`<meta name="forge-verify" content="tok123">`, "tok123"));
  assert.ok(!hasVerifyToken(`<meta name="forge-verify" content="other">`, "tok123"));
});

test("tables from OpenAPI definitions", () => {
  const t = tablesFromOpenApi({ definitions: { tutor_notes: { properties: { id: {}, note: {} } }, children: { properties: { id: {} } } } });
  assert.deepEqual(t, [{ name: "children", columns: ["id"] }, { name: "tutor_notes", columns: ["id", "note"] }]);
});

test("masking keeps two characters", () => {
  assert.equal(maskValue("Tobi is doing well"), "To•••");
  assert.equal(maskValue(null), "∅");
  assert.deepEqual(maskRow({ id: "3f2a", n: 42 }), { id: "3f•••", n: "42•••" });
});

// ---- rule kinds against a fake database ----

const accounts: AccountState[] = [
  { label: "Parent A", role: "parent", userId: "uA", signInError: null },
  { label: "Parent B", role: "parent", userId: "uB", signInError: null },
  { label: "Tutor", role: "tutor", userId: "uT", signInError: null },
];

type Db = Record<string, Record<string, unknown>[]>;
/** who → visible rows per table, a stand-in for row level security */
function fakeQuery(visible: (as: string | null, table: string) => Record<string, unknown>[]): QueryFn {
  return async (as, table, filter, limit) => {
    let rows = visible(as, table);
    if (filter) rows = rows.filter((r) => r[filter.column] === filter.value);
    return { rows: rows.slice(0, limit), error: null };
  };
}

const data: Db = {
  children: [
    { id: "c1", parent_id: "uA", name: "Tobi" },
    { id: "c2", parent_id: "uB", name: "Zara" },
  ],
  tutor_notes: [
    { id: "n1", child_id: "c1", tutor_id: "uT", note: "Tobi is improving" },
    { id: "n2", child_id: "c2", tutor_id: "uT", note: "Zara needs practice" },
  ],
};

const rule = (r: Partial<Rule>): Rule => ({
  id: "r", project_id: "p", plain_text: "x", kind: "no_anonymous_read", table_name: "tutor_notes",
  owner_column: "", actor_label: "", other_label: "", allowed_roles: [], assumption: "", approved: true, position: 0, ...r,
});

const fixDb = fakeQuery((as, t) => {
  if (as === null) return [];
  if (t === "children") return as === "Tutor" ? data.children! : data.children!.filter((c) => c.parent_id === (as === "Parent A" ? "uA" : "uB"));
  if (t === "tutor_notes") return as === "Tutor" ? data.tutor_notes! : [];
  return [];
});
const flawDb = fakeQuery((as, t) => {
  if (as === null) return [];
  if (t === "tutor_notes") return data.tutor_notes!; // FLAW: any signed-in user
  return [];
});

test("role_only_read fails with FLAW, with masked evidence", async () => {
  const r = await runRule(rule({ kind: "role_only_read", actor_label: "Parent A", allowed_roles: ["tutor"] }), accounts, flawDb, "abc");
  assert.equal(r.outcome, "fail");
  assert.equal(r.evidence.observed, "2 rows");
  assert.equal(r.evidence.sample?.note, "Tu•••".replace("Tu", "To"));
  assert.ok(!JSON.stringify(r.evidence).includes("improving"));
});

test("role_only_read passes with FIX and a positive control", async () => {
  const r = await runRule(rule({ kind: "role_only_read", actor_label: "Parent A", allowed_roles: ["tutor"] }), accounts, fixDb, "abc");
  assert.equal(r.outcome, "pass");
  assert.match(r.evidence.control ?? "", /Tutor \(tutor\) can read 2 rows/);
});

test("removing seed data turns a pass into inconclusive, never pass", async () => {
  const empty = fakeQuery(() => []);
  const r1 = await runRule(rule({ kind: "role_only_read", actor_label: "Parent A", allowed_roles: ["tutor"] }), accounts, empty, "abc");
  const r2 = await runRule(rule({ kind: "owner_only_read", table_name: "children", owner_column: "parent_id", actor_label: "Parent A", other_label: "Parent B" }), accounts, empty, "abc");
  const r3 = await runRule(rule({ kind: "no_anonymous_read" }), accounts, empty, "abc");
  assert.deepEqual([r1.outcome, r2.outcome, r3.outcome], ["inconclusive", "inconclusive", "inconclusive"]);
});

test("owner_only_read: reading another family's child fails", async () => {
  const leaky = fakeQuery((as, t) => (as && t === "children" ? data.children! : []));
  const r = await runRule(rule({ kind: "owner_only_read", table_name: "children", owner_column: "parent_id", actor_label: "Parent A", other_label: "Parent B" }), accounts, leaky, "abc");
  assert.equal(r.outcome, "fail");
  assert.equal(r.evidence.request, "select * from children where parent_id = ‹Parent B› limit 5");
  const ok = await runRule(rule({ kind: "owner_only_read", table_name: "children", owner_column: "parent_id", actor_label: "Parent A", other_label: "Parent B" }), accounts, fixDb, "abc");
  assert.equal(ok.outcome, "pass");
});

test("no_anonymous_read: permission denied counts as refused", async () => {
  const denied: QueryFn = async (as, t, f, l) => (as === null ? { rows: [], error: { code: "42501", message: "permission denied for table tutor_notes" } } : fixDb(as, t, f, l));
  const r = await runRule(rule({ kind: "no_anonymous_read" }), accounts, denied, "abc");
  assert.equal(r.outcome, "pass");
  assert.equal(r.evidence.observed, "Permission denied");
});

test("network errors and failed sign-ins are errors, never passes", async () => {
  const broken: QueryFn = async () => ({ rows: [], error: { message: "fetch failed" } });
  const r = await runRule(rule({ kind: "role_only_read", actor_label: "Parent A", allowed_roles: ["tutor"] }), accounts, broken, "abc");
  assert.equal(r.outcome, "error");
  const throws: QueryFn = async () => { throw new Error("socket hang up"); };
  assert.equal((await runRule(rule({ kind: "no_anonymous_read" }), accounts, throws, "abc")).outcome, "error");
  const noSignIn = accounts.map((a) => (a.label === "Parent A" ? { ...a, userId: null, signInError: "Invalid login credentials" } : a));
  const r3 = await runRule(rule({ kind: "role_only_read", actor_label: "Parent A", allowed_roles: ["tutor"] }), noSignIn, fixDb, "abc");
  assert.equal(r3.outcome, "error");
  assert.match(r3.evidence.message ?? "", /Invalid login credentials/);
});

test("validation drops invented tables, columns and labels", () => {
  const tables = [{ name: "children", columns: ["id", "parent_id"] }, { name: "tutor_notes", columns: [] }];
  const acc = accounts.map(({ label, role }) => ({ label, role }));
  const base = { plain_text: "x", owner_column: "", other_label: "", allowed_roles: [], assumption: "" };
  assert.equal(validateRule({ ...base, kind: "no_anonymous_read", table_name: "payments", actor_label: "" }, tables, acc).ok, false);
  assert.equal(validateRule({ ...base, kind: "owner_only_read", table_name: "children", owner_column: "owner", actor_label: "Parent A", other_label: "Parent B" }, tables, acc).ok, false);
  assert.equal(validateRule({ ...base, kind: "role_only_read", table_name: "tutor_notes", actor_label: "Tutor", allowed_roles: ["tutor"] }, tables, acc).ok, false);
  const ok = validateRule({ ...base, kind: "role_only_read", table_name: "tutor_notes", actor_label: "Parent A", allowed_roles: ["tutor", "admin"] }, tables, acc);
  assert.ok(ok.ok && /admin/.test(ok.rule.assumption));
});
