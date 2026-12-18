import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AccountState, QueryFn } from "./checks";

// Clients for the app under test (CLAUDE.md §5.2). Public URL + public key only.
// One fresh client per account, never shared, never persisted.

function freshClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(15_000) }) },
  });
}

export interface SignInInput {
  label: string;
  role: string;
  email: string;
  password: string;
}

export async function signIn(url: string, key: string, email: string, password: string) {
  const client = freshClient(url, key);
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return { client: null, userId: null, error: error?.message ?? "Sign-in returned no user" } as const;
  }
  return { client, userId: data.user.id, error: null } as const;
}

export interface TargetSession {
  accounts: AccountState[];
  query: QueryFn;
  close: () => Promise<void>;
}

export async function openTarget(url: string, key: string, inputs: SignInInput[]): Promise<TargetSession> {
  const anon = freshClient(url, key);
  const clients = new Map<string, SupabaseClient>();
  const signIns = await Promise.all(
    inputs.map((input) =>
      signIn(url, key, input.email, input.password).catch((e: unknown) => ({
        client: null,
        userId: null,
        error: e instanceof Error ? e.message : "Sign-in failed",
      })),
    ),
  );
  const accounts: AccountState[] = inputs.map((input, i) => {
    const r = signIns[i];
    if (r?.client) clients.set(input.label, r.client);
    return { label: input.label, role: input.role, userId: r?.userId ?? null, signInError: r ? r.error : "Sign-in failed" };
  });

  const query: QueryFn = async (as, table, filter, limit) => {
    const client = as === null ? anon : clients.get(as);
    if (!client) return { rows: [], error: { message: `${as} isn't signed in.` } };
    let q = client.from(table).select("*");
    if (filter) q = q.eq(filter.column, filter.value);
    const { data, error } = await q.limit(limit);
    if (error) return { rows: [], error: { code: error.code, message: error.message } };
    return { rows: (data ?? []) as Record<string, unknown>[], error: null };
  };

  return {
    accounts,
    query,
    close: async () => {
      await Promise.all([...clients.values()].map((c) => c.auth.signOut({ scope: "local" }).catch(() => undefined)));
    },
  };
}
