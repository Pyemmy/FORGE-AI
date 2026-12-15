-- Run first in the real Brightpath project: every SELECT policy on tutor_notes.
-- Drop any other SELECT policy so only forge_demo_notes_select remains.
select policyname, cmd from pg_policies where tablename = 'tutor_notes';
