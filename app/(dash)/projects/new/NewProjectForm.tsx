"use client";
import { useForge } from "@/components/ForgeClient";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ErrorNote} from "@/components/ui";
import { DEMO_APP } from "@/lib/demo/app";
import type { Project } from "@/lib/types";

const SAMPLE_BRIEF = `Brightpath Tutors needs a parent portal. Parents log in to follow their own child's progress. Tutors keep private notes about each child. Parents must only ever see their own children, and must never see tutor notes. Nobody should see anything without logging in.`;

export function NewProjectForm() {
  const { api, href, demo } = useForge();
  const router = useRouter();
  const [form, setForm] = useState({ client_name: "", app_url: "", brief: "", freelancer_name: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const urlError = touched.app_url && form.app_url && !/^https?:\/\/\S+\.\S+|^http:\/\/(127\.0\.0\.1|localhost)/.test(form.app_url)
    ? "Use the full address, starting with https://"
    : "";
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <form
      className="mt-10 grid gap-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          const { project } = await api<{ project: Project }>("/api/projects", { json: form });
          router.push(href(`/projects/${project.id}?new=1`));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Couldn't add the app.");
          setBusy(false);
        }
      }}
    >
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <label htmlFor="client_name" className="field-label">Client</label>
          <input id="client_name" className="input" autoComplete="organization" required value={form.client_name} onChange={set("client_name")} />
          <p className="field-hint">As the client would write it. It appears on their Proof Passport.</p>
        </div>
        <div>
          <label htmlFor="freelancer_name" className="field-label">Your name or studio</label>
          <input id="freelancer_name" className="input" autoComplete="name" value={form.freelancer_name} onChange={set("freelancer_name")} />
          <p className="field-hint">The Passport is issued under this name.</p>
        </div>
      </div>
      <div>
        <label htmlFor="app_url" className="field-label">Live app address</label>
        <input
          id="app_url"
          className="input"
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://brightpath.lovable.app"
          required
          value={form.app_url}
          onChange={set("app_url")}
          onBlur={() => setTouched({ ...touched, app_url: true })}
          aria-invalid={!!urlError}
          aria-describedby="app_url_hint"
        />
        {urlError ? <p className="field-error">{urlError}</p> : (
          <p id="app_url_hint" className="field-hint">The published app, not the editor. Only add apps you built or have written permission to test.</p>
        )}
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="brief" className="field-label">The client&rsquo;s brief</label>
          {!form.brief && (
            <button type="button" className="text-sm text-muted underline underline-offset-2 hover:text-ink" onClick={() =>
                setForm(
                  demo
                    ? { client_name: form.client_name || DEMO_APP.client, freelancer_name: form.freelancer_name || DEMO_APP.freelancer, app_url: form.app_url || DEMO_APP.url, brief: SAMPLE_BRIEF }
                    : { ...form, brief: SAMPLE_BRIEF },
                )
              }>
              Use the Brightpath sample
            </button>
          )}
        </div>
        <textarea id="brief" className="input min-h-44" value={form.brief} onChange={set("brief")} />
        <p className="field-hint">Paste what the client asked for. FORGE turns it into rules you approve before anything is tested.</p>
      </div>
      <div>
        <ErrorNote>{error}</ErrorNote>
        <Button type="submit" busy={busy} busyLabel="Adding…" className="mt-2">
          Add the app and read it
        </Button>
      </div>
    </form>
  );
}
