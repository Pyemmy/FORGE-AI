import { cookies } from "next/headers";
import { z } from "zod";
import { body, fail, handle, ok } from "@/lib/http";
import { SESSION_COOKIE, sessionToken } from "@/lib/session";
import { safeEqual } from "@/lib/crypto";
import { env } from "@/lib/env";

const attempts = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  return handle(async () => {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const a = attempts.get(ip);
    if (a && a.until > Date.now()) return fail("Too many tries. Wait a minute and try again.", 429);
    const { passcode } = await body(req, z.object({ passcode: z.string().min(1).max(200) }));
    if (!safeEqual(passcode, env.dashboardPasscode)) {
      const n = (a?.n ?? 0) + 1;
      attempts.set(ip, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
      await new Promise((r) => setTimeout(r, 400));
      return fail("That passcode isn't right.", 401);
    }
    attempts.delete(ip);
    (await cookies()).set(SESSION_COOKIE, await sessionToken(env.dashboardPasscode), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return ok({ ok: true });
  });
}
