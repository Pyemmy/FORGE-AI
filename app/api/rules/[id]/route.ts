import { z } from "zod";
import { db } from "@/lib/db";
import { body, fail, handle, NotFound, ok, uuid } from "@/lib/http";
import { getAccounts, getProject, removeRules } from "@/lib/data";
import { validateRule } from "@/lib/validateRules";
import type { Rule } from "@/lib/types";

const Patch = z.object({
  plain_text: z.string().trim().min(1).max(160).optional(),
  kind: z.enum(["no_anonymous_read", "owner_only_read", "role_only_read"]).optional(),
  table_name: z.string().trim().min(1).optional(),
  owner_column: z.string().trim().optional(),
  actor_label: z.string().trim().optional(),
  other_label: z.string().trim().optional(),
  allowed_roles: z.array(z.string().trim()).optional(),
  approved: z.boolean().optional(),
});

async function load(id: string): Promise<Rule> {
  const { data } = await db().from("rules").select("*").eq("id", id).maybeSingle<Rule>();
  if (!data || data.archived_at) throw new NotFound("That rule doesn't exist.");
  return data;
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/rules/[id]">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const rule = await load(id);
    const patch = await body(req, Patch);
    const next = { ...rule, ...patch };
    const technical = ["kind", "table_name", "owner_column", "actor_label", "other_label", "allowed_roles"] as const;
    const changedTechnical = technical.some((k) => k in patch);
    if (changedTechnical || patch.plain_text) {
      const project = await getProject(rule.project_id);
      const accounts = (await getAccounts(rule.project_id)).map((a) => ({ label: a.label, role: a.role }));
      const v = validateRule(next, project.tables, accounts);
      if (!v.ok) return fail(v.reason, 422);
      Object.assign(next, v.rule);
      // A person checked the technical line, so the AI's guess no longer applies.
      if (changedTechnical) next.assumption = v.rule.assumption === rule.assumption ? "" : v.rule.assumption;
    }
    const { id: _id, project_id: _p, archived_at: _a, ...update } = next;
    const { data: saved, error } = await db().from("rules").update(update).eq("id", id).is("archived_at", null).select("*").maybeSingle<Rule>();
    if (error) throw new Error(`Update rule: ${error.message}`);
    if (!saved) throw new NotFound("That rule doesn't exist.");
    return ok({ rule: saved });
  });
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/rules/[id]">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    await load(id);
    await removeRules([id]);
    return ok({ ok: true });
  });
}
