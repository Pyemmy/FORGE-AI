// Which wording a run or Passport shows. No I/O, so it can be unit tested.
import type { Result, Rule } from "./types";

/**
 * The rules as they were when this run tested them. Snapshot wins; current rule fills gaps.
 * If a rule has several results, the first one wins: pass the proof run's results first.
 */
export function rulesForRun(current: Rule[], results: Result[]): Rule[] {
  const currentById = new Map(current.map((r) => [r.id, r]));
  const byId = new Map<string, Rule>();
  for (const result of results) {
    if (byId.has(result.rule_id)) continue;
    const rule = result.rule_snapshot ?? currentById.get(result.rule_id);
    if (rule) byId.set(result.rule_id, rule);
  }
  // Rules still waiting for a result, while the run is going.
  for (const rule of current) {
    if (rule.approved && !rule.archived_at && !byId.has(rule.id)) byId.set(rule.id, rule);
  }
  return [...byId.values()].sort((a, b) => a.position - b.position || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
