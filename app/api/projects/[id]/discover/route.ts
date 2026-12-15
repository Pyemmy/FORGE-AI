import { db } from "@/lib/db";
import { discover, forgetDiscovery } from "@/lib/discover";
import { handle, ok, uuid } from "@/lib/http";
import { getProject } from "@/lib/data";

export const maxDuration = 60;

// Section 5.1: saves the Supabase URL, public key and tables; returns fingerprint and secrets.
export async function POST(_req: Request, ctx: RouteContext<"/api/projects/[id]/discover">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const project = await getProject(id);
    forgetDiscovery(project.app_url);
    const found = await discover(project.app_url, project.verify_token);
    const update: Record<string, unknown> = {
      target_supabase_url: found.supabaseUrl,
      target_public_key: found.publicKey,
    };
    // Keep tables the user typed by hand if discovery can't list them.
    if (found.tables) update.tables = found.tables;
    if (found.verifyTokenFound && !project.verified_at) update.verified_at = new Date().toISOString();
    await db().from("projects").update(update).eq("id", id);
    return ok({
      discover: {
        fingerprint: found.fingerprint,
        assets: found.assets,
        supabaseUrl: found.supabaseUrl,
        publicKeyKind: found.publicKeyKind,
        publicKeyPreview: found.publicKey ? `${found.publicKey.slice(0, 14)}…` : null,
        secrets: found.secrets,
        tables: found.tables,
        tablesNote: found.tablesNote,
        verified: found.verifyTokenFound || !!project.verified_at,
        bytesScanned: found.bytesScanned,
      },
    });
  });
}
