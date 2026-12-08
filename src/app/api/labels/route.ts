import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/session";
import { core, errorBody } from "@/core";

// The FSSAI label audit runs while this request waits (up to about 5 minutes).
export const maxDuration = 320;

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  const r = await core.labelCheck(userId, await req.json().catch(() => null));
  return r.ok ? NextResponse.json(r.data) : NextResponse.json(errorBody(r), { status: r.status });
}
