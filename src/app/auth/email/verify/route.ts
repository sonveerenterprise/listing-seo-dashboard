// Email sign-in, step 2: the code form posts here. The core checks the code for this browser's state and address and
// returns a one-time sign-in code, which is exchanged for tokens exactly like the Google callback does.
import { NextResponse } from "next/server";
import { coreAuth } from "@/core";
import { afterSignIn, appBase, clearEmailCookie, clearStateCookie, emailCookieName, names, readCookie, sameOriginPost, setSignedInHint, setTokenCookies } from "@/lib/auth-cookies";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const base = appBase();
  if (!sameOriginPost(req.headers)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const cookies = req.headers.get("cookie");
  const state = readCookie(cookies, names().state);
  const rawEmail = readCookie(cookies, emailCookieName());
  let email = ""; // Next stores cookie values URI-encoded
  try { email = rawEmail ? decodeURIComponent(rawEmail) : ""; } catch { /* malformed: treated as missing */ }
  const form = await req.formData().catch(() => null);
  const code = String(form?.get("code") ?? "").replace(/\s/g, "").slice(0, 12);
  const back = (q: Record<string, string>) => { const u = new URL("/login", base); u.search = new URLSearchParams(q).toString(); return u; };
  if (!state || !email) return NextResponse.redirect(back({ e: "expired" }), 303);

  const v = await coreAuth.emailVerify(email, code, state).catch(() => ({ ok: false as const, status: 0 }));
  if (!v.ok) {
    const e = v.status === 400 ? "code" : v.status === 429 ? "tries" : "unavailable";
    return NextResponse.redirect(back(e === "code" ? { step: "code", e } : { e }), 303);
  }
  const pair = await coreAuth.exchange(v.code, state).catch(() => null);
  if (!pair) return NextResponse.redirect(back({ error: "signin" }), 303);

  const res = NextResponse.redirect(new URL(afterSignIn(cookies), base), 303);
  setTokenCookies(res, pair);
  setSignedInHint(res, pair.refreshExpiresAt);
  clearStateCookie(res);
  clearEmailCookie(res);
  res.headers.set("cache-control", "no-store");
  res.headers.set("referrer-policy", "no-referrer");
  return res;
}
