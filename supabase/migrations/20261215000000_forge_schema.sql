-- FORGE's own database. Only the server reads or writes it, with the service role key.
-- RLS is on for every table and there are no policies, so the public key can read nothing.

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  app_url text not null,
  brief text not null default '',
  target_supabase_url text,
  target_public_key text,            -- public by design: it ships in the app's JS
  tables jsonb not null default '[]', -- discovered or typed: [{ "name": "", "columns": [""] }]
  verify_token text not null,
  verified_at timestamptz,
  freelancer_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists test_accounts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  label text not null,
  role text not null,
  email text not null,
  password_enc text not null,        -- AES-256-GCM; never returned to the browser
  user_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists rules (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  plain_text text not null,
  kind text not null check (kind in ('no_anonymous_read','owner_only_read','role_only_read')),
  table_name text not null,
  owner_column text not null default '',
  actor_label text not null default '',
  other_label text not null default '',
  allowed_roles text[] not null default '{}',
  assumption text not null default '',
  approved boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  release_fingerprint text not null,
  status text not null check (status in ('running','passed','failed','error')),
  secrets_findings jsonb not null default '[]',
  auto_proof boolean not null default false,   -- Re-verify: issue a proof automatically if it passes
  error_message text not null default '',
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists results (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references runs(id) on delete cascade,
  rule_id uuid not null references rules(id) on delete cascade,
  outcome text not null check (outcome in ('pass','fail','inconclusive','error')),
  evidence jsonb not null,
  impact text not null default '',
  fix_prompt text not null default '',
  explain_status text not null default 'none' check (explain_status in ('none','pending','done','failed')),
  created_at timestamptz not null default now()
);

create table if not exists proofs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  run_id uuid not null references runs(id),
  release_fingerprint text not null,
  slug text unique not null,
  freelancer_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists rules_project_idx on rules(project_id, position);
create index if not exists runs_project_idx on runs(project_id, started_at desc);
create index if not exists results_run_idx on results(run_id);
create index if not exists proofs_project_idx on proofs(project_id, created_at desc);

alter table projects enable row level security;
alter table test_accounts enable row level security;
alter table rules enable row level security;
alter table runs enable row level security;
alter table results enable row level security;
alter table proofs enable row level security;
-- No policies on purpose.

-- Defence in depth: the public roles get no table privileges at all.
revoke all on projects, test_accounts, rules, runs, results, proofs from anon, authenticated;
