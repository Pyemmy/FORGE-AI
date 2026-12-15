-- FLAW: any signed-in user can read tutor notes
drop policy if exists "forge_demo_notes_select" on public.tutor_notes;
create policy "forge_demo_notes_select" on public.tutor_notes
  for select to authenticated using (true);
