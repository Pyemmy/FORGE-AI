import { db } from "@/lib/db";
import { handle, ok, uuid } from "@/lib/http";

export async function DELETE(_req: Request, ctx: RouteContext<"/api/accounts/[id]">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const { error } = await db().from("test_accounts").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return ok({ ok: true });
  });
}
