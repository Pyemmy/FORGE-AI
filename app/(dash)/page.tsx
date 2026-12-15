import Link from "next/link";
import { listProjects } from "@/lib/data";
import { projectStatus } from "@/lib/status";
import { Icon, StatusMark } from "@/components/marks";
import type { ProjectStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Client apps" };

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function ProjectsPage() {
  const projects = await listProjects();
  const rows = await Promise.all(
    projects.map(async (p) => {
      const s = await projectStatus(p).catch(() => ({ status: "unreachable" as ProjectStatus, proof: null, live: null }));
      return { p, ...s };
    }),
  );
  const broken = rows.filter((r) => r.status === "broken");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl">Client apps</h1>
          <p className="mt-3 text-muted">
            Every proof is checked against the live app each time this page loads. A new release makes the old proof out of date.
          </p>
        </div>
        <Link href="/projects/new" className="btn btn-primary">
          <Icon name="plus" size={16} />
          Add a client app
        </Link>
      </div>

      {broken.map(({ p, live }) => (
        <div key={p.id} role="alert" className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-fail-soft px-5 py-4 text-ink">
          <Icon name="cross" className="text-fail" />
          <p className="font-medium">
            {p.client_name}: {live?.reason ?? "a rule failed."}
          </p>
          {live?.brokenRun && (
            <Link href={`/projects/${p.id}/runs/${live.brokenRun.id}`} className="link ml-auto text-sm font-medium">
              See what failed
            </Link>
          )}
        </div>
      ))}

      {rows.length === 0 ? (
        <section className="mt-14 max-w-xl rounded-lg bg-sheet px-8 py-10">
          <h2 className="text-2xl">No client apps yet</h2>
          <p className="mt-3 text-muted">
            Add the first one with its web address and the client&rsquo;s brief. FORGE reads the live app, drafts the client&rsquo;s rules, and tests them with real accounts.
          </p>
          <Link href="/projects/new" className="btn btn-primary mt-6">
            Add a client app
          </Link>
        </section>
      ) : (
        <div className="mt-10 overflow-hidden rounded-lg bg-sheet">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Client apps and the status of their proof</caption>
            <thead className="hidden text-sm text-muted md:table-header-group">
              <tr className="border-b border-line-soft">
                <th scope="col" className="px-6 py-3 font-medium">Client</th>
                <th scope="col" className="px-6 py-3 font-medium">Proof</th>
                <th scope="col" className="px-6 py-3 font-medium">Release proved</th>
                <th scope="col" className="px-6 py-3 font-medium">Proof issued</th>
                <th scope="col" className="px-6 py-3"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, status, proof }) => (
                <tr key={p.id} className="group relative block border-b border-line-soft last:border-0 hover:bg-paper/60 md:table-row">
                  <td className="block px-6 pb-1 pt-5 md:table-cell md:py-5">
                    <Link href={`/projects/${p.id}`} className="font-display text-xl after:absolute after:inset-0 after:content-['']">
                      {p.client_name}
                    </Link>
                    <div className="mt-0.5 text-sm text-muted">{hostOf(p.app_url)}</div>
                  </td>
                  <td className="block px-6 py-1 md:table-cell md:py-5">
                    <StatusMark status={status} />
                  </td>
                  <td className="block px-6 py-1 text-sm md:table-cell md:py-5">
                    {proof ? <span className="hash">{proof.release_fingerprint}</span> : <span className="text-muted">None yet</span>}
                  </td>
                  <td className="block px-6 pb-5 pt-1 text-sm text-muted md:table-cell md:py-5 tabular">
                    {proof ? fmt.format(new Date(proof.created_at)) : ""}
                  </td>
                  <td className="hidden px-6 py-5 text-right md:table-cell">
                    <Icon name="chevron" className="inline text-muted group-hover:text-ink" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
