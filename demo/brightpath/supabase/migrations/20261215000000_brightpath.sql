-- Brightpath Tutors: a made-up client app used only to demo FORGE locally.
-- Mirrors the tables the Lovable prompt in CLAUDE.md asks for.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('parent','tutor'))
);

create table public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  grade text not null default ''
);

create table public.tutor_notes (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  note text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.tutor_notes enable row level security;

create or replace function public.is_tutor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'tutor');
$$;

create policy "profiles_select_own_or_tutor" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_tutor());

create policy "children_select_parent_or_tutor" on public.children
  for select to authenticated using (parent_id = auth.uid() or public.is_tutor());

-- Starts in the FIX state. sql/flaw.sql and sql/fix.sql toggle it.
create policy "forge_demo_notes_select" on public.tutor_notes
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'tutor'));

create policy "tutor_notes_insert_tutor" on public.tutor_notes
  for insert to authenticated with check (tutor_id = auth.uid() and public.is_tutor());
