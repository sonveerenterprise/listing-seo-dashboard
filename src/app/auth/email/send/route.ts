// Email sign-in, step 1: the login form posts the address here. Starts a sign-in state (as for Google), asks the core
// to email a code bound to it, and shows the code form. Same-origin form posts only.
import { NextResponse } from "next/server";
import { coreAuth } from "@/core";
import { appBase, newState, sameOriginPost, setEmailCookie, setStateCookie, setToolCookie } from "@/lib/auth-cookies";
import { toolOf } from "@/components/tool";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const base = appBase();
  if (!sameOriginPost(req.headers)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const form = await req.formData().catch(() => null);
  const email = String(form?.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const tool = toolOf(form?.get("tool"));
  const back = (q: Record<string, string>) => { const u = new URL("/login", base); u.search = new URLSearchParams(tool ? { ...q, tool } : q).toString(); return u; };
  if (!email) return NextResponse.redirect(back({ e: "email" }), 303);

  const state = newState();
  const r = await coreAuth.emailSend(email, state).catch(() => ({ ok: false as const, status: 0 }));
  if (!r.ok) {
    const e = r.status === 400 ? "email" : r.status === 429 ? "sends" : r.status === 503 ? "off" : "unavailable";
    return NextResponse.redirect(back({ e }), 303);
  }
  const res = NextResponse.redirect(back({ step: "code" }), 303);
  setStateCookie(res, state);
  setEmailCookie(res, email);
  setToolCookie(res, tool);
  res.headers.set("cache-control", "no-store");
  return res;
}
