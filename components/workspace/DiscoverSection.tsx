"use client";
import { useForge } from "@/components/ForgeClient";
import { useEffect, useRef, useState } from "react";
import { Button, CopyButton, ErrorNote} from "@/components/ui";
import { Icon, Spinner } from "@/components/marks";
import { Fact, Facts, Section } from "./Section";
import type { Project, SecretFinding, TableInfo } from "@/lib/types";

export interface DiscoverView {
  fingerprint: string;
  assets: string[];
  supabaseUrl: string | null;
  publicKeyKind: "anon_jwt" | "publishable" | null;
  publicKeyPreview: string | null;
  secrets: SecretFinding[];
  tables: TableInfo[] | null;
  tablesNote: string;
  verified: boolean;
  bytesScanned: number;
}

function host(url: string | null) {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function TablesEditor({ project, onSaved }: { project: Project; onSaved: (p: Project) => void }) {
  const { api } = useForge();
  const [text, setText] = useState(project.tables.map((t) => `${t.name}: ${t.columns.join(", ")}`).join("\n"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="mt-2">
      <label htmlFor="tables" className="field-label">Tables, one per line</label>
      <textarea
        id="tables"
        className="input hash min-h-32 text-sm"
        placeholder={"children: id, parent_id, name\ntutor_notes: id, child_id, tutor_id, note"}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p className="field-hint">Write the table name, a colon, then its columns. Columns help FORGE check owner rules.</p>
      <ErrorNote>{error}</ErrorNote>
      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        busy={busy}
        busyLabel="Saving…"
        onClick={async () => {
          setBusy(true);
          setError("");
          const tables = text
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean)
            .map((l) => {
              const [name = "", cols = ""] = l.split(":");
              return { name: name.trim(), columns: cols.split(",").map((c) => c.trim()).filter(Boolean) };
            });
          try {
            const { project: p } = await api<{ project: Project }>(`/api/projects/${project.id}`, { method: "PATCH", json: { tables } });
            onSaved(p);
          } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't save the tables.");
          } finally {
            setBusy(false);
          }
        }}
      >
        Save tables
      </Button>
    </div>
  );
}

export function DiscoverSection({ project, onProject, autoStart }: { project: Project; onProject: (p: Project) => void; autoStart: boolean }) {
  const { api } = useForge();
  const [view, setView] = useState<DiscoverView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editTables, setEditTables] = useState(false);
  const started = useRef(false);

  async function run() {
    setBusy(true);
    setError("");
    try {
      const { discover } = await api<{ discover: DiscoverView }>(`/api/projects/${project.id}/discover`, { method: "POST" });
      setView(discover);
      onProject({
        ...project,
        target_supabase_url: discover.supabaseUrl,
        target_public_key: discover.publicKeyPreview,
        tables: discover.tables ?? project.tables,
        verified_at: discover.verified ? project.verified_at ?? new Date().toISOString() : project.verified_at,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read the app.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (autoStart || !project.target_supabase_url) void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const supa = view?.supabaseUrl ?? project.target_supabase_url;
  const tables = project.tables;
  const metaTag = `<meta name="forge-verify" content="${project.verify_token}">`;

  return (
    <Section
      id="app"
      title="The live app"
      intro={<>FORGE reads <a className="link" href={project.app_url} target="_blank" rel="noreferrer">{host(project.app_url)}</a> like a visitor&rsquo;s browser: the page and its code files.</>}
      aside={
        <Button variant="secondary" onClick={run} busy={busy} busyLabel="Reading the app…">
          <Icon name="refresh" size={16} />
          Read the app again
        </Button>
      }
    >
      {busy && !view && (
        <p className="flex items-center gap-3 text-muted" role="status">
          <Spinner /> Fetching the page, fingerprinting the release and scanning its code for leaked keys…
        </p>
      )}
      <ErrorNote>{error}</ErrorNote>

      {(view || supa) && (
        <Facts>
          <Fact label="Release">
            {view ? (
              <span className="hash text-lg">{view.fingerprint}</span>
            ) : (
              <span className="text-muted">Read the app to fingerprint the current release.</span>
            )}
            {view && <p className="mt-1 text-sm text-muted">A fingerprint of {view.assets.length} published files. A new publish gives a new fingerprint.</p>}
          </Fact>
          <Fact label="Supabase project">
            {supa ? <span className="hash">{host(supa)}</span> : <span className="text-fail">Not found in the app&rsquo;s code</span>}
            {view?.publicKeyKind && (
              <p className="mt-1 text-sm text-muted">
                Public key found ({view.publicKeyKind === "publishable" ? "publishable key" : "anon key"}). It&rsquo;s meant to be public; row level security is what protects the data.
              </p>
            )}
          </Fact>
          {view && (
            <Fact label="Leaked secrets">
              {view.secrets.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-pass">
                  <Icon name="check" /> None found in {Math.round(view.bytesScanned / 1024)} KB of code
                </span>
              ) : (
                <div className="rounded-md bg-fail-soft px-4 py-3">
                  <p className="flex items-center gap-1.5 font-medium text-fail">
                    <Icon name="cross" /> {view.secrets.length === 1 ? "1 secret is" : `${view.secrets.length} secrets are`} visible to every visitor
                  </p>
                  <ul className="mt-2 grid gap-1 text-sm">
                    {view.secrets.map((s, i) => (
                      <li key={i}>
                        {s.type} in <span className="hash">{s.file}</span>: <span className="hash">{s.preview}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm">Rotate the key, move it to the server, and publish again. A proof can&rsquo;t be issued until it&rsquo;s gone.</p>
                </div>
              )}
            </Fact>
          )}
          <Fact label="Tables">
            {tables.length > 0 && !editTables ? (
              <>
                <ul className="flex flex-wrap gap-x-5 gap-y-1">
                  {tables.map((t) => (
                    <li key={t.name}>
                      <span className="hash">{t.name}</span>
                      <span className="text-sm text-muted"> {t.columns.length ? `${t.columns.length} columns` : "columns unknown"}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" className="mt-2 text-sm text-muted underline underline-offset-2 hover:text-ink" onClick={() => setEditTables(true)}>
                  Edit tables
                </button>
              </>
            ) : (
              <>
                {view?.tablesNote && <p className="text-sm text-muted">{view.tablesNote}</p>}
                <TablesEditor
                  project={project}
                  onSaved={(p) => {
                    onProject(p);
                    setEditTables(false);
                  }}
                />
              </>
            )}
          </Fact>
          <Fact label="Ownership">
            {project.verified_at ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-pass"><Icon name="check" /> Confirmed by a tag on the live app</span>
            ) : (
              <details className="group">
                <summary className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink">
                  <Icon name="chevron" size={16} className="transition-transform group-open:rotate-90" />
                  Not confirmed. Show the tag to add to the app
                </summary>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <code className="hash rounded-sm bg-paper px-3 py-2 text-sm break-all">{metaTag}</code>
                  <CopyButton text={metaTag} label="Copy tag" />
                </div>
                <p className="field-hint">Add it to the app&rsquo;s index.html, publish, then read the app again.</p>
              </details>
            )}
          </Fact>
        </Facts>
      )}
    </Section>
  );
}
