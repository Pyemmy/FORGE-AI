import { z } from "zod";
import { db, must } from "@/lib/db";
import { body, fail, handle, ok, uuid } from "@/lib/http";
import { getAccounts, getProject, getRules } from "@/lib/data";
import { validateRule } from "@/lib/validateRules";

const Add = z.object({
  plain_text: z.string().trim().min(1).max(160),
  kind: z.enum(["no_anonymous_read", "owner_only_read", "role_only_read"]),
  table_name: z.string().trim().min(1),
  owner_column: z.string().trim().default(""),
  actor_label: z.string().trim().default(""),
  other_label: z.string().trim().default(""),
  allowed_roles: z.array(z.string().trim()).default([]),
});

// Write a rule by hand, for when the AI draft misses one.
export async function POST(req: Request, ctx: RouteContext<"/api/projects/[id]/rules">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const project = await getProject(id);
    const input = await body(req, Add);
    const accounts = (await getAccounts(id)).map((a) => ({ label: a.label, role: a.role }));
    const v = validateRule({ ...input, assumption: "" }, project.tables, accounts);
    if (!v.ok) return fail(v.reason, 422);
    const position = (await getRules(id)).length;
    must(await db().from("rules").insert({ ...v.rule, project_id: id, approved: true, position }).select("id").single(), "Save rule");
    return ok({ rules: await getRules(id) }, 201);
  });
}
