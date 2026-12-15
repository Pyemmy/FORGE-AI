import { handle, ok, uuid } from "@/lib/http";
import { getProofForRun, getResults, getRun } from "@/lib/data";
import { whyNoProof } from "@/lib/proofs";

// The run screen polls this every second.
export async function GET(_req: Request, ctx: RouteContext<"/api/runs/[id]">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const run = await getRun(id);
    const results = await getResults(id);
    const proof = await getProofForRun(id);
    return ok({ run, results, proof, whyNoProof: whyNoProof(run, results) });
  });
}
