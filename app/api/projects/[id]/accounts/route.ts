import { z } from "zod";
import { db, must } from "@/lib/db";
import { body, fail, handle, ok, uuid } from "@/lib/http";
import { getProject } from "@/lib/data";
import { encrypt } from "@/lib/crypto";
import { signIn } from "@/lib/target";
import type { TestAccount } from "@/lib/types";

export const maxDuration = 30;

const Add = z.object({
  label: z.string().trim().min(1, "Give the account a label, like Parent A").max(40),
  role: z.string().trim().min(1, "Add the role the app uses, like parent").max(40),
  email: z.string().trim().email("That email doesn't look right").max(200),
  password: z.string().min(1, "Add the password").max(200),
});

// Signs in once to confirm the password, then stores it encrypted. The password never comes back.
export async function POST(req: Request, ctx: RouteContext<"/api/projects/[id]/accounts">) {
  return handle(async () => {
    const id = uuid.parse((await ctx.params).id);
    const project = await getProject(id);
    const input = await body(req, Add);
    if (!project.target_supabase_url || !project.target_public_key) {
      return fail("Run Discover first, so FORGE knows where this app signs people in.", 422);
    }
    const { data: clash } = await db().from("test_accounts").select("id").eq("project_id", id).eq("label", input.label).maybeSingle();
    if (clash) return fail(`There's already an account called ${input.label}.`, 409);

    const r = await signIn(project.target_supabase_url, project.target_public_key, input.email, input.password).catch((e: unknown) => ({
      userId: null,
      error: e instanceof Error ? e.message : "Sign-in failed",
    }));
    if (!r.userId) return fail(`Couldn't sign in as ${input.email}: ${r.error}`, 422);

    const account = must(
      await db()
        .from("test_accounts")
        .insert({ project_id: id, label: input.label, role: input.role, email: input.email, password_enc: encrypt(input.password), user_id: r.userId })
        .select("id,project_id,label,role,email,user_id")
        .single<TestAccount>(),
      "Save account",
    );
    return ok({ account }, 201);
  });
}
