-- FIX: only tutors can read tutor notes
drop policy if exists "forge_demo_notes_select" on public.tutor_notes;
create policy "forge_demo_notes_select" on public.tutor_notes
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'tutor'));
