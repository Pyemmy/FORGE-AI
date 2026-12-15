import { after } from "next/server";
import { z } from "zod";
import { body, handle, ok, uuid } from "@/lib/http";
import { getProject } from "@/lib/data";
import { createRun, executeRun } from "@/lib/runner";

export const maxDuration = 60;

// Starts a run. The response returns as soon as the release is fingerprinted;
// the checks continue after it, writing a result row as each rule finishes.
export async function POST(req: Request, ctx: RouteContext<"/api/projects/[id]/runs">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    await getProject(id);
    const { reverify } = await body(req, z.object({ reverify: z.boolean().default(false) }));
    const run = await createRun(id, { autoProof: reverify });
    after(() => executeRun(run.id));
    return ok({ run }, 202);
  });
}
