import { z } from "zod";
import { db } from "@/lib/db";
import { body, handle, ok, uuid } from "@/lib/http";
import { getRun } from "@/lib/data";
import { issueProof } from "@/lib/proofs";

export async function POST(req: Request, ctx: RouteContext<"/api/runs/[id]/proof">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const { freelancer_name } = await body(req, z.object({ freelancer_name: z.string().trim().max(120).optional() }));
    if (freelancer_name !== undefined) {
      const run = await getRun(id);
      await db().from("projects").update({ freelancer_name }).eq("id", run.project_id);
    }
    const proof = await issueProof(id);
    return ok({ proof }, 201);
  });
}
