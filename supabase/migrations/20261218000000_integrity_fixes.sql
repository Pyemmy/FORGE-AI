-- Integrity fixes. Run this before deploying the code that goes with it. Safe to run twice.

-- 1. Issued Passports must not change after the fact.
-- Each result keeps the rule exactly as it was tested, and a tested rule is archived, never deleted.
alter table results add column if not exists rule_snapshot jsonb;

update results r
set rule_snapshot = to_jsonb(ru)
from rules ru
where ru.id = r.rule_id and r.rule_snapshot is null;

alter table rules add column if not exists archived_at timestamptz;

-- Replace the cascading foreign key on results.rule_id, whatever it is called.
do $$
declare
  fk record;
begin
  for fk in
    select c.conname
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.conrelid = 'results'::regclass
      and c.confrelid = 'rules'::regclass
      and c.contype = 'f'
      and a.attname = 'rule_id'
  loop
    execute format('alter table results drop constraint %I', fk.conname);
  end loop;
end $$;

-- Deferred to commit: deleting a project cascades to rules and, through runs, to results.
-- The check must wait until both are gone, whichever cascade runs first.
alter table results
  add constraint results_rule_id_fkey
  foreign key (rule_id) references rules(id)
  on delete no action deferrable initially deferred;
