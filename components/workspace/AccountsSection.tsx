"use client";
import { useForge } from "@/components/ForgeClient";
import { useState } from "react";
import { Button, ErrorNote} from "@/components/ui";
import { Icon } from "@/components/marks";
import { Section } from "./Section";
import type { Project, TestAccount } from "@/lib/types";

const EMPTY = { label: "", role: "", email: "", password: "" };

function nextLabel(accounts: TestAccount[]) {
  const labels = new Set(accounts.map((a) => a.label));
  if (!labels.has("Parent A")) return { label: "Parent A", role: "parent" };
  if (!labels.has("Parent B")) return { label: "Parent B", role: "parent" };
  if (!labels.has("Tutor")) return { label: "Tutor", role: "tutor" };
  return { label: "", role: "" };
}

export function AccountsSection({
  project,
  accounts,
  onAccounts,
}: {
  project: Project;
  accounts: TestAccount[];
  onAccounts: (a: TestAccount[]) => void;
}) {
  const { api } = useForge();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const ready = !!project.target_supabase_url;
  const suggestion = nextLabel(accounts);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <Section
      id="accounts"
      title="Test accounts"
      intro="Accounts you created in the client's app for testing. FORGE signs in as each one. Use made-up people only: two with the same role to check they can't see each other's data, and one for each other role."
    >
      {accounts.length > 0 && (
        <ul className="grid gap-px overflow-hidden rounded-md border border-line-soft bg-line-soft">
          {accounts.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 bg-sheet px-4 py-3">
              <span className="min-w-28 font-medium">{a.label}</span>
              <span className="text-sm text-muted">role <span className="hash text-ink">{a.role}</span></span>
              <span className="min-w-0 flex-1 truncate text-sm text-muted">{a.email}</span>
              {a.user_id ? (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-pass"><Icon name="check" size={16} /> Signed in</span>
              ) : (
                <span className="text-sm text-muted">Not signed in yet</span>
              )}
              <Button
                type="button"
                variant="danger-quiet"
                busy={removing === a.id}
                busyLabel="Removing…"
                aria-label={`Remove ${a.label}`}
                onClick={async () => {
                  setRemoving(a.id);
                  try {
                    await api(`/api/accounts/${a.id}`, { method: "DELETE" });
                    onAccounts(accounts.filter((x) => x.id !== a.id));
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Couldn't remove the account.");
                  } finally {
                    setRemoving(null);
                  }
                }}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      {!ready ? (
        <p className="text-muted">Read the app first, so FORGE knows where it signs people in.</p>
      ) : (
        <form
          className={`${accounts.length ? "mt-7" : ""} grid gap-5 sm:grid-cols-2 lg:grid-cols-[1fr_0.8fr_1.4fr_1fr_auto] lg:items-start`}
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const input = { ...form, label: form.label || suggestion.label, role: form.role || suggestion.role };
            try {
              const { account } = await api<{ account: TestAccount }>(`/api/projects/${project.id}/accounts`, { json: input });
              onAccounts([...accounts, account]);
              setForm(EMPTY);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Couldn't add the account.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div>
            <label htmlFor="acc-label" className="field-label">Label</label>
            <input id="acc-label" className="input" placeholder={suggestion.label || "Parent A"} value={form.label} onChange={set("label")} required={!suggestion.label} />
          </div>
          <div>
            <label htmlFor="acc-role" className="field-label">Role in the app</label>
            <input id="acc-role" className="input" placeholder={suggestion.role || "parent"} value={form.role} onChange={set("role")} required={!suggestion.role} autoCapitalize="none" />
          </div>
          <div>
            <label htmlFor="acc-email" className="field-label">Email</label>
            <input id="acc-email" className="input" type="email" inputMode="email" autoComplete="off" value={form.email} onChange={set("email")} required />
          </div>
          <div>
            <label htmlFor="acc-password" className="field-label">Password</label>
            <input id="acc-password" className="input" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} required />
          </div>
          <div className="sm:col-span-2 lg:col-span-1 lg:pt-[1.6rem]">
            <Button type="submit" variant="secondary" busy={busy} busyLabel="Signing in…" className="w-full lg:w-auto">
              Sign in and add
            </Button>
          </div>
        </form>
      )}
      <ErrorNote>{error}</ErrorNote>
      {ready && <p className="field-hint mt-4">Passwords are encrypted and never shown again. FORGE only reads data with these accounts.</p>}
    </Section>
  );
}
