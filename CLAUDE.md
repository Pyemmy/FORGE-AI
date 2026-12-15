# FORGE AI — Hackathon Demo Build Spec

> Read this file before every task. It is the source of truth for the demo build.
> Team: Owoade Opeyemi (product, design, frontend with Claude Code) · EL Mustapha (backend).
> Last updated: 15 Dec 2026.

## 1. What we are building

**FORGE AI is an AI QA agent for freelancers who build client apps with AI tools (Lovable, Bolt).**
It reads the client's brief, drafts the client's rules in plain English, tests those rules on the live app with real test accounts, shows the evidence in a report tied to the exact release it tested, and marks that proof out of date when the app changes.

One line: **AI builds it. FORGE proves it. Every release must earn its proof.**

### How the judges score us (same four questions for every team)

| Judging question | What it means for this build |
|---|---|
| 01 Impact: does it matter? | Real problem (AI-built apps leaking data), shown on a realistic client app. |
| 02 Execution: does it work? | **"A working demo beats a perfect deck."** Every result on screen must come from a real request made during the run. This is where most of our time goes. |
| 03 Design: is it easy to use? | Clear, calm, pleasant. The Proof Passport is the hero screen. Also targets the Best Design award. |
| 04 Pitch: can you tell the story? | Problem → live demo → what's next. |

Track: **AI and agents** (tools that use AI to save people real time). The AI must be visible and useful: it turns a brief into tests, explains failures and writes the fix prompt. **Pass and fail always come from real tests, never from the model's opinion.**

## 2. Scope

### Must have (the demo fails without these)
1. Create a project: client name, app URL, client brief, test accounts (label, role, email, password).
2. **Discover**: read the live app's published files → release fingerprint, Supabase URL and public key, leaked-secrets check.
3. **Rulebook**: Claude drafts rules from the brief + table list; the user edits and approves each one.
4. **Run**: deterministic checks for every approved rule, plus the secrets check. Live progress on screen.
5. **Results**: pass / fail / inconclusive / error per rule, with redacted evidence. For each fail, Claude writes the plain-English impact and a fix prompt for Lovable.
6. **Proof Passport**: a public page `/p/[slug]` created from a run with no fails or errors. Shows the client, release fingerprint, test time, each rule's result, and what was not tested.
7. **Living Proof**: the Passport computes its status on every load: **Current**, **Out of date** (the release fingerprint changed) or **Broken** (a later run on the same release failed). A "Re-verify" action runs the checks again.

### Should have (only after every Must works end to end on the deployed URL)
- Ownership check: the target app's `index.html` contains `<meta name="forge-verify" content="<project token>">`.
- Projects dashboard with status badges.
- Test-account passwords encrypted at rest (AES-256-GCM, key in env).
- A simple passcode on the dashboard (middleware). Only `/p/[slug]` is public.

### Won't build for the demo (say so honestly if asked)
- Write, update or delete tests: checks only read data.
- Scheduled checks (cron) or a Supabase project connection for database rule changes.
- Non-Supabase backends, mobile apps, payments.
- FORGE user accounts, billing, teams.

## 3. Stack

- **Next.js (App Router) + TypeScript (strict) + Tailwind**, deployed on **Vercel**.
- **FORGE's own database: a separate Supabase project.** Accessed only from server code with the service role key. RLS enabled on every table with no public policies.
- **Checks against the target app: `@supabase/supabase-js`** using the target app's public URL and key. It handles both the older anon JWT keys and the newer `sb_publishable_` keys, so don't hand-roll auth headers.
- **AI: `@anthropic-ai/sdk`**, model **`claude-sonnet-5-5`** (fast, cheap enough for a live demo). Use structured outputs (`output_config.format` with a JSON schema); see section 6.
- Long route handlers: set `export const maxDuration = 60`.

### Environment variables (server only, never `NEXT_PUBLIC_`)
```
ANTHROPIC_API_KEY=
FORGE_SUPABASE_URL=
FORGE_SUPABASE_SERVICE_ROLE_KEY=
FORGE_ENCRYPTION_KEY=          # 32-byte hex, for test-account passwords
FORGE_DASHBOARD_PASSCODE=
```

## 4. Data model (FORGE's own Supabase)

```sql
create table projects (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  app_url text not null,
  brief text not null default '',
  target_supabase_url text,
  target_public_key text,            -- public by design: it ships in the app's JS
  verify_token text not null,        -- generate in app code: crypto.randomBytes(12).toString('hex')
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table test_accounts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  label text not null,               -- "Parent A", "Parent B", "Tutor"
  role text not null,                -- matches the app's own role values, e.g. 'parent', 'tutor'
  email text not null,
  password_enc text not null,        -- encrypted (Should); never returned to the browser
  user_id uuid                       -- filled after first successful sign-in
);

create table rules (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  plain_text text not null,          -- what the client reads
  kind text not null check (kind in ('no_anonymous_read','owner_only_read','role_only_read')),
  table_name text not null,
  owner_column text not null default '',
  actor_label text not null default '',
  other_label text not null default '',
  allowed_roles text[] not null default '{}',
  assumption text not null default '',
  approved boolean not null default false,
  position int not null default 0
);

create table runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  release_fingerprint text not null,
  status text not null check (status in ('running','passed','failed','error')),
  secrets_findings jsonb not null default '[]',
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table results (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references runs(id) on delete cascade,
  rule_id uuid not null references rules(id) on delete cascade,
  outcome text not null check (outcome in ('pass','fail','inconclusive','error')),
  evidence jsonb not null,           -- redacted; see section 5.4
  impact text not null default '',
  fix_prompt text not null default '',
  created_at timestamptz not null default now()
);

create table proofs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  run_id uuid not null references runs(id),
  release_fingerprint text not null,
  slug text unique not null,
  freelancer_name text not null default '',
  created_at timestamptz not null default now()
);

alter table projects enable row level security;
alter table test_accounts enable row level security;
alter table rules enable row level security;
alter table runs enable row level security;
alter table results enable row level security;
alter table proofs enable row level security;
-- No policies: only the server (service role) reads or writes.
```

## 5. The checks (deterministic, no AI)

### 5.1 Discover (`lib/discover.ts`)
1. `GET app_url` → HTML. Collect `script[src]`, `link[rel=stylesheet][href]` and `link[rel=modulepreload][href]`.
2. **Release fingerprint** = first 10 hex characters of SHA-256 over the **sorted list of asset paths**. Do not hash the whole HTML: some hosts inject per-request content, which would make every fetch look like a new release. Vite (Lovable) puts content hashes in asset file names, so a new build gives a new fingerprint.
3. Fetch each same-origin JS file (cap 5 MB in total). Extract:
   - Supabase URL: `https://[a-z0-9]{20}\.supabase\.co`
   - Public key: a JWT whose decoded payload has `"role":"anon"`, or a string starting `sb_publishable_`
4. **Secrets check** (critical if found):
   - a JWT whose payload has `"role":"service_role"`
   - `sb_secret_…`
   - `sk_live_…`, `rk_live_…` (Stripe)
   - `sk-ant-…` (Anthropic)
   - `sk-proj-…` or `sk-` followed by 32+ alphanumerics (OpenAI)
   - `-----BEGIN … PRIVATE KEY-----`

   Report the type, file and a masked preview (first 6 characters + `•••`). Never store the full secret.
5. Optional table discovery: `GET {supabase_url}/rest/v1/` with header `apikey: <public key>` may return the API schema (table and column names). It may be restricted. If it fails, the user types table names and owner columns by hand. **The fallback is required.**
6. Ownership (Should): look for the `forge-verify` meta tag with the project's token.

### 5.2 Signing in test accounts
For each test account, create a fresh client: `createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })`. Then call `auth.signInWithPassword({ email, password })` and store `user.id` on the account. **One client per account, never shared.** A failed sign-in makes the dependent rules `error`, with the message shown.

### 5.3 Rule kinds
Every rule ends as exactly one of `pass | fail | inconclusive | error`.

| Kind | Fields used | Test | Pass when | Positive control (to avoid false passes) |
|---|---|---|---|---|
| `no_anonymous_read` | `table_name` | A client with **no** session: `from(table).select('*').limit(1)` | 0 rows, or a permission error | none |
| `owner_only_read` | `table_name`, `owner_column`, `actor_label`, `other_label` | Signed in as the actor: `.select('*').eq(owner_column, other.user_id).limit(5)` | 0 rows | The actor reads its **own** rows (`.eq(owner_column, actor.user_id)`). 0 rows there → `inconclusive` ("no data to compare"), never `pass`. |
| `role_only_read` | `table_name`, `allowed_roles`, `actor_label` (an account **outside** those roles) | Signed in as the actor: `.select('*').limit(5)` | 0 rows | An account **inside** `allowed_roles` reads ≥1 row. Otherwise `inconclusive`. |

Network errors or exceptions give `error`, never `pass`.

### 5.4 Evidence (stored in `results.evidence`)
```json
{
  "actor": "Parent A",
  "request": "select * from tutor_notes limit 5",
  "expected": "0 rows",
  "observed": "2 rows",
  "columns": ["id", "child_id", "tutor_id", "note", "created_at"],
  "sample": { "id": "3f…•••", "note": "To•••" },
  "release": "a1b2c3d4e5",
  "at": "2026-12-16T14:02:11Z"
}
```
Mask every value: first 2 characters + `•••`. The demo uses made-up data, but this is the product's rule.

## 6. AI calls (Claude, server only)

Use `output_config: { format: { type: "json_schema", schema } }` with `additionalProperties: false` and every field `required`. The JSON arrives in the text content block; parse it with `JSON.parse`. Use empty strings, not nulls.

### 6.1 Draft rules (`lib/ai/draftRules.ts`)
- **Input:** the brief, the table list (with columns if known), and the test-account labels and roles.
- **System prompt (outline):**
  - "You are FORGE AI, a QA lead. Turn the client's brief into testable access rules. Use ONLY these three kinds: no_anonymous_read, owner_only_read, role_only_read.
  - Only use tables and columns that are in the list.
  - Write `plain_text` for a non-technical client, max 12 words.
  - If you had to guess anything (an owner column, a role name), say so in `assumption`.
  - Don't invent rules the brief doesn't support. 4 to 8 rules."
- **Schema:**
  ```json
  { "rules": [ { "plain_text": "", "kind": "no_anonymous_read|owner_only_read|role_only_read",
      "table_name": "", "owner_column": "", "actor_label": "", "other_label": "",
      "allowed_roles": [""], "assumption": "" } ] }
  ```
- **Before saving:** validate server-side that every table, column and label exists. Drop or flag anything that doesn't.

### 6.2 Explain a failure (`lib/ai/explainFailure.ts`)
- **Input:** the rule, its redacted evidence, and the builder (default "Lovable").
- **Output:**
  ```json
  { "impact": "", "fix_prompt": "" }
  ```
  - `impact`: 2 plain sentences on who could see what.
  - `fix_prompt`: an instruction the freelancer pastes into Lovable, e.g. "Change the row level security on tutor_notes so only users whose profile role is 'tutor' can read it. Parents must not be able to select any rows."
- **System prompt rule:** "Describe only what the evidence shows. Never say the app is secure."

### 6.3 Report wording
The Passport text is a **template filled with real results**, not AI prose. That keeps it from claiming more than was tested.

## 7. Living Proof (status logic)

```
current_fp = discover(app_url).fingerprint          // cache 60 s per project
if current_fp != proof.release_fingerprint          -> OUT_OF_DATE  ("A new release was published after this proof.")
else if a run on current_fp after proof has a fail  -> BROKEN       ("A rule failed on this release after the proof was issued.")
else                                                -> CURRENT
```
- **Creating a proof:** only from a run with 0 `fail` and 0 `error`. `inconclusive` rules appear under "Not tested".
- **Re-verify** runs all approved rules again. If they pass, it creates a new proof for the new fingerprint. If anything fails, the Passport shows BROKEN and the dashboard shows an alert.

## 8. API routes (route handlers; every one except the Passport sits behind the passcode)

| Method | Route | Does |
|---|---|---|
| POST | `/api/projects` | Create a project |
| POST | `/api/projects/[id]/discover` | Section 5.1; saves Supabase URL, key and tables; returns fingerprint and secrets findings |
| POST | `/api/projects/[id]/accounts` | Add a test account; signs in once to confirm the password and store `user_id` |
| POST | `/api/projects/[id]/rules/draft` | Section 6.1 |
| PATCH | `/api/rules/[id]` | Edit or approve a rule |
| POST | `/api/projects/[id]/runs` | Start a run; writes a `results` row as each rule finishes |
| GET | `/api/runs/[id]` | Run status and results. The UI polls every 1 s; no websockets. |
| POST | `/api/runs/[id]/proof` | Create a Passport (only if the run qualifies) |
| GET | `/p/[slug]` | Public Passport page; computes status live (section 7) |

## 9. Screens (Owoade owns the visuals)

1. **Projects**: client apps with a status badge: Current / Out of date / Broken / Not verified.
2. **New project**: client name, app URL, brief, test accounts. Then "Discover" shows the fingerprint, the found Supabase project and the secrets result.
3. **Rulebook**: AI-drafted rules as plain sentences. Each one shows an expandable technical line (kind, table, actor) and any assumption in amber. Approve, edit, delete. A "Draft with AI" button with a visible loading state.
4. **Run**: rules tick from waiting → running → pass/fail, one by one. Show the release fingerprint at the top. **This is the live moment on stage, so make it readable from the back of a room.**
5. **Result detail**: what should happen, what happened, the evidence, the impact, and the fix prompt with a Copy button.
6. **Proof Passport (hero)**:
   - Header: freelancer name, client name, release, test time.
   - A large status banner (Current / Out of date / Broken).
   - A list of rules with pass marks, a "Not tested" section, and a "What this proof does not cover" line.
   - Must look excellent on a phone too, because the client opens it from a link.

Design rules:
- Colour carries meaning only: pass, fail and out of date.
- WCAG AA contrast.
- No generic dashboard look.
- Put the logo and wordmark behind one component (`<Brand />`) so the real logo, which hasn't arrived yet, is a one-file swap.

## 10. Safety rules (non-negotiable)
- Only test apps we own or have written permission to test. For the demo, only the Brightpath app in section 11.
- Checks read data only. No inserts, updates, deletes or load testing.
- `ANTHROPIC_API_KEY`, the FORGE service role key and test passwords never reach the browser. Use `import 'server-only'` in every module that touches them.
- Never log a password or a full secret.
- **No hard-coded or mocked results anywhere in the UI.** If something can't run, show `error` or `inconclusive`.
- Before the pitch, run FORGE's own secrets check against FORGE's deployed URL. It must come back clean.

## 11. The demo target app: Brightpath Tutors (Owoade builds this in Lovable)

Brightpath and every person in it are made up for the demo. Say so on stage.

**Lovable setup:** connect **your own Supabase project** (not Lovable Cloud) so you have the SQL editor.

**Prompt for Lovable:**
> Build a parent portal for a tutoring centre called Brightpath Tutors, using Supabase email and password sign-in. Tables:
> - `profiles`: id = the auth user id, full_name, role (`parent` or `tutor`)
> - `children`: id, parent_id references profiles, name, grade
> - `tutor_notes`: id, child_id references children, tutor_id references profiles, note, created_at
>
> Parents see only their own children and their progress. Tutors see all children and write private notes about them. Parents must never see tutor notes. Enable row level security on every table. Keep the design clean and simple.

**Seed data** (create users in Supabase → Authentication → Add user, with auto-confirm on):

| Account | Role | Data |
|---|---|---|
| parent.a@… | parent | child "Tobi" |
| parent.b@… | parent | child "Zara" |
| tutor@… | tutor | one note about Tobi, one about Zara |

**Planting and toggling the flaw (Supabase SQL editor, save each as a snippet).**

First check which select policies exist:
```sql
select policyname, cmd from pg_policies where tablename = 'tutor_notes';
```
Drop any other SELECT policy on `tutor_notes` so only ours remains. Permissive policies combine with OR, so one loose policy opens the whole table.

```sql
-- FLAW: any signed-in user can read tutor notes
drop policy if exists "forge_demo_notes_select" on public.tutor_notes;
create policy "forge_demo_notes_select" on public.tutor_notes
  for select to authenticated using (true);

-- FIX: only tutors can read tutor notes
drop policy if exists "forge_demo_notes_select" on public.tutor_notes;
create policy "forge_demo_notes_select" on public.tutor_notes
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'tutor'));
```
The regression on stage is the FLAW snippet run again, plus a small visible change published from Lovable so the fingerprint changes.

## 12. Build order and owners

| When | EL Mustapha (backend) | Owoade (design + frontend) |
|---|---|---|
| **Tue 15 Dec, afternoon to night** | Repo, Supabase schema, `discover`, account sign-in, the 3 rule kinds as a script that runs against Brightpath and prints results | Brightpath in Lovable + seed data + FLAW/FIX snippets; Passport and Run screen designs |
| **Wed 16 Dec** | Claude draft + explain, API routes, proofs + Living Proof status, deploy to Vercel | Screens wired to the API with Claude Code; Passport page; short deck (problem, demo, what's next) |
| **Wed night** | Full dry run on the **deployed** URLs, twice from a fresh project | Same |
| **Thu 17 Dec, morning** | Bug fixes only, no new features | Rehearse 3 times; record a backup video of the full demo |

If the pitch date is different, keep the order and move the dates.

## 13. Definition of done (demo)
- [ ] On the **deployed** FORGE URL: from pasting the brief to a Proof Passport in under 3 minutes. Time it; that number goes in the pitch.
- [ ] With FLAW on, "Tutor notes are visible to tutors only" fails, with evidence and a fix prompt. With FIX on, it passes.
- [ ] Positive controls work: removing seed data turns a pass into `inconclusive`, not `pass`.
- [ ] After a new Lovable publish, the Passport shows **Out of date** on the next page load. Re-verify with FLAW on shows **Broken**.
- [ ] The secrets check against FORGE's own URL is clean. No secrets appear in network responses to the browser.
- [ ] The whole demo runs twice in a row with no manual database edits other than the FLAW/FIX snippets.
- [ ] A backup video of the full demo is recorded.

## 14. Two-minute demo script (matches the judging questions)
1. **(0:00) Problem:** "AI made everyone a builder. In an audit of 200 live AI-built apps, 91% had a security hole, and freelancers carry the blame." *(Impact)*
2. **(0:20)** "Brightpath, a made-up tutoring centre, hired a freelancer who built this parent portal in Lovable in an afternoon."
3. **(0:30)** Paste the brief → **Draft with AI** → six plain-English rules → approve. *(AI)*
4. **(0:50)** **Run** → rules tick live → *Tutor notes are visible to tutors only* **FAILS**: signed in as a parent, FORGE read a note about another family's child. Show the evidence and the fix prompt. *(Execution)*
5. **(1:10)** Apply the fix → Re-verify → all pass → open the **Proof Passport**. *(Design)*
6. **(1:30)** "Two weeks later she ships a messaging feature…" Publish + FLAW → reload the client's Passport → **Out of date** → Re-verify → **Broken**, with an alert. *(The Living Proof moment)*
7. **(1:50)** "Brief to proof in [measured time]. AI builds it. FORGE proves it. Every release must earn its proof. Next: a pilot with 10 freelancers in January." *(Pitch)*

## 15. Conventions for Claude Code
- TypeScript strict. No `any` in check or AI code.
- Server-only logic in `lib/` and route handlers. The UI calls API routes only.
- Small, focused commits. On Thursday, no refactors and no dependency upgrades.
- Every async UI state has a loading, an error and an empty state.
- When unsure, choose the honest result (`inconclusive` or `error`) over a pass.
