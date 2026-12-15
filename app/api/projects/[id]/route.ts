import { z } from "zod";
import { db, must } from "@/lib/db";
import { body, handle, ok, uuid } from "@/lib/http";
import { getProject } from "@/lib/data";
import type { Project } from "@/lib/types";

const Patch = z.object({
  client_name: z.string().trim().min(1).max(120).optional(),
  brief: z.string().max(8000).optional(),
  freelancer_name: z.string().trim().max(120).optional(),
  tables: z
    .array(z.object({ name: z.string().trim().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "Table names use letters, numbers and _"), columns: z.array(z.string().trim().min(1)).max(200) }))
    .max(100)
    .optional(),
});

export async function PATCH(req: Request, ctx: RouteContext<"/api/projects/[id]">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    await getProject(id);
    const patch = await body(req, Patch);
    const project = must(await db().from("projects").update(patch).eq("id", id).select("*").single<Project>(), "Update project");
    return ok({ project });
  });
}
