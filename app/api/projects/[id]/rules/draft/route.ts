import { db, must } from "@/lib/db";
import { fail, handle, ok, uuid } from "@/lib/http";
import { getAccounts, getProject, getRules, removeRules } from "@/lib/data";
import { draftRules } from "@/lib/ai/draftRules";
import { validateDrafts } from "@/lib/validateRules";
import type { Rule } from "@/lib/types";

export const maxDuration = 60;

// Section 6.1. Replaces rules that aren't approved yet; approved rules stay.
export async function POST(_req: Request, ctx: RouteContext<"/api/projects/[id]/rules/draft">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const project = await getProject(id);
    if (!project.brief.trim()) return fail("Paste the client's brief first.", 422);
    if (!project.tables.length) return fail("FORGE needs the app's table list. Run Discover or type the tables in.", 422);
    const accounts = (await getAccounts(id)).map((a) => ({ label: a.label, role: a.role }));
    if (!accounts.length) return fail("Add at least one test account first.", 422);

    const drafts = await draftRules({ brief: project.brief, tables: project.tables, accounts });
    const { rules, dropped } = validateDrafts(drafts, project.tables, accounts);

    const existing = await getRules(id);
    await removeRules(existing.filter((r) => !r.approved).map((r) => r.id));
    const start = existing.filter((r) => r.approved).length;
    const approvedTexts = new Set(existing.filter((r) => r.approved).map((r) => r.plain_text.toLowerCase()));
    const fresh = rules.filter((r) => !approvedTexts.has(r.plain_text.toLowerCase()));
    if (fresh.length) {
      must(
        await db()
          .from("rules")
          .insert(fresh.map((r, i) => ({ ...r, project_id: id, approved: false, position: start + i })))
          .select("id"),
        "Save rules",
      );
    }
    return ok({ rules: await getRules(id), dropped } satisfies { rules: Rule[]; dropped: unknown });
  });
}
