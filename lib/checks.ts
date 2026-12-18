// The three rule kinds (CLAUDE.md §5.3). Deterministic: no AI decides an outcome.
// Every rule ends as exactly one of pass | fail | inconclusive | error.
// A network error or exception is never a pass. A pass needs a positive control.

import { maskRow } from "./mask";
import type { Evidence, Outcome, Rule } from "./types";

export interface QueryError {
  code?: string;
  message: string;
}

export interface QueryOutcome {
  rows: Record<string, unknown>[];
  error: QueryError | null;
}

/** `as` is a test account label, or null for a visitor who isn't signed in. */
export type QueryFn = (
  as: string | null,
  table: string,
  filter: { column: string; value: string } | null,
  limit: number,
) => Promise<QueryOutcome>;

export interface AccountState {
  label: string;
  role: string;
  userId: string | null;
  signInError: string | null;
}

export interface RuleOutcome {
  outcome: Outcome;
  evidence: Evidence;
}

const STRANGER = "A visitor who isn't signed in";

/** Postgres "permission denied" means the database refused: that counts as 0 rows, not an error. */
function refused(e: QueryError | null): boolean {
  return !!e && (e.code === "42501" || /permission denied/i.test(e.message));
}

function rowsWord(n: number): string {
  return n === 1 ? "1 row" : `${n} rows`;
}

/** The outcome of a rule the run had no time left to check: an error, never a pass. */
export function outOfTime(rule: Rule, release: string): RuleOutcome {
  return {
    outcome: "error",
    evidence: {
      actor: rule.actor_label || STRANGER, request: "", expected: "", observed: "not run", columns: [], sample: null,
      release, at: new Date().toISOString(), ms: 0,
      message: "FORGE ran out of time before this check. Run again.",
    },
  };
}

export async function runRule(
  rule: Rule,
  accounts: AccountState[],
  query: QueryFn,
  release: string,
): Promise<RuleOutcome> {
  const started = Date.now();
  const at = new Date().toISOString();
  const base = { release, at, columns: [] as string[], sample: null };
  const done = (outcome: Outcome, e: Omit<Evidence, "release" | "at" | "ms" | "columns" | "sample"> & Partial<Evidence>): RuleOutcome => ({
    outcome,
    evidence: { ...base, ...e, ms: Date.now() - started },
  });
  const byLabel = (label: string) => accounts.find((a) => a.label === label);
  const t = rule.table_name;

  try {
    if (rule.kind === "no_anonymous_read") {
      const request = `select * from ${t} limit 1`;
      const main = await query(null, t, null, 1);
      if (main.error && !refused(main.error)) {
        return done("error", { actor: STRANGER, request, expected: "0 rows", observed: "Query failed", message: main.error.message });
      }
      if (main.rows.length > 0) {
        return done("fail", {
          actor: STRANGER, request, expected: "0 rows", observed: rowsWord(main.rows.length),
          columns: Object.keys(main.rows[0] ?? {}), sample: maskRow(main.rows[0] ?? {}),
        });
      }
      const observed = main.error ? "Permission denied" : "0 rows";
      // Positive control: some signed-in account must see data, or an empty table would look like a pass.
      for (const acc of accounts.filter((a) => a.userId)) {
        const ctl = await query(acc.label, t, null, 1);
        if (!ctl.error && ctl.rows.length > 0) {
          return done("pass", {
            actor: STRANGER, request, expected: "0 rows", observed,
            columns: Object.keys(ctl.rows[0] ?? {}),
            control: `${acc.label} can read ${t}, so the table has data a stranger would have seen.`,
          });
        }
      }
      return done("inconclusive", {
        actor: STRANGER, request, expected: "0 rows", observed,
        control: `None of the test accounts can read ${t}, so there was no data to compare.`,
      });
    }

    const actor = byLabel(rule.actor_label);
    if (!actor) {
      return done("error", { actor: rule.actor_label || "?", request: "", expected: "", observed: "Not run", message: `No test account is labelled "${rule.actor_label}".` });
    }
    if (!actor.userId) {
      return done("error", { actor: actor.label, request: "", expected: "", observed: "Not run", message: `${actor.label} couldn't sign in: ${actor.signInError ?? "unknown reason"}.` });
    }

    if (rule.kind === "owner_only_read") {
      const other = byLabel(rule.other_label);
      if (!other) {
        return done("error", { actor: actor.label, request: "", expected: "", observed: "Not run", message: `No test account is labelled "${rule.other_label}".` });
      }
      if (!other.userId) {
        return done("error", { actor: actor.label, request: "", expected: "", observed: "Not run", message: `${other.label} couldn't sign in, so FORGE doesn't know whose rows to look for: ${other.signInError ?? "unknown reason"}.` });
      }
      const col = rule.owner_column;
      const request = `select * from ${t} where ${col} = ‹${other.label}› limit 5`;
      const main = await query(actor.label, t, { column: col, value: other.userId }, 5);
      if (main.error && !refused(main.error)) {
        return done("error", { actor: actor.label, request, expected: "0 rows", observed: "Query failed", message: main.error.message });
      }
      if (main.rows.length > 0) {
        return done("fail", {
          actor: actor.label, request, expected: "0 rows", observed: rowsWord(main.rows.length),
          columns: Object.keys(main.rows[0] ?? {}), sample: maskRow(main.rows[0] ?? {}),
        });
      }
      const observed = main.error ? "Permission denied" : "0 rows";
      const ctl = await query(actor.label, t, { column: col, value: actor.userId }, 5);
      if (ctl.error && !refused(ctl.error)) {
        return done("error", { actor: actor.label, request, expected: "0 rows", observed, message: `Control query failed: ${ctl.error.message}` });
      }
      if (ctl.rows.length > 0) {
        return done("pass", {
          actor: actor.label, request, expected: "0 rows", observed,
          columns: Object.keys(ctl.rows[0] ?? {}),
          control: `${actor.label} can read ${rowsWord(ctl.rows.length)} of their own in ${t}.`,
        });
      }
      return done("inconclusive", {
        actor: actor.label, request, expected: "0 rows", observed,
        control: `${actor.label} has no rows of their own in ${t}, so there was no data to compare.`,
      });
    }

    // role_only_read: the actor is an account OUTSIDE allowed_roles.
    if (rule.allowed_roles.includes(actor.role)) {
      return done("error", { actor: actor.label, request: "", expected: "", observed: "Not run", message: `${actor.label} has the role "${actor.role}", which this rule allows. Pick an account outside ${rule.allowed_roles.join(", ")}.` });
    }
    const request = `select * from ${t} limit 5`;
    const main = await query(actor.label, t, null, 5);
    if (main.error && !refused(main.error)) {
      return done("error", { actor: actor.label, request, expected: "0 rows", observed: "Query failed", message: main.error.message });
    }
    if (main.rows.length > 0) {
      return done("fail", {
        actor: actor.label, request, expected: "0 rows", observed: rowsWord(main.rows.length),
        columns: Object.keys(main.rows[0] ?? {}), sample: maskRow(main.rows[0] ?? {}),
      });
    }
    const observed = main.error ? "Permission denied" : "0 rows";
    const insiders = accounts.filter((a) => a.userId && rule.allowed_roles.includes(a.role));
    for (const ins of insiders) {
      const ctl = await query(ins.label, t, null, 5);
      if (!ctl.error && ctl.rows.length > 0) {
        return done("pass", {
          actor: actor.label, request, expected: "0 rows", observed,
          columns: Object.keys(ctl.rows[0] ?? {}),
          control: `${ins.label} (${ins.role}) can read ${rowsWord(ctl.rows.length)} in ${t}.`,
        });
      }
    }
    return done("inconclusive", {
      actor: actor.label, request, expected: "0 rows", observed,
      control: insiders.length
        ? `No ${rule.allowed_roles.join(" or ")} account could read ${t}, so there was no data to compare.`
        : `There's no signed-in test account with the role ${rule.allowed_roles.join(" or ")} to compare with.`,
    });
  } catch (e) {
    return done("error", {
      actor: rule.actor_label || STRANGER, request: "", expected: "", observed: "Not run",
      message: e instanceof Error ? e.message : "Unexpected error",
    });
  }
}
