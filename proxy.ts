import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSession } from "./lib/session";

// The dashboard (/projects) and its API sit behind the passcode. The landing page
// (/), the guided demo (/tour), sample Passports (/demo/p/…), real Passports
// (/p/…), link-preview images (/og/…) and the unlock screen are public.
export async function proxy(req: NextRequest) {
  if (await isValidSession(req.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unlock the dashboard first." }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/unlock";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!$|p/|demo/|tour$|og/|unlock|api/unlock|_next/|favicon|icon|apple-icon|opengraph-image|robots.txt).*)"],
};
