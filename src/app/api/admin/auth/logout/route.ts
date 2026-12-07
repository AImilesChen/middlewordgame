import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_KV_PREFIX,
  buildSessionCookieHeader,
  isLocalHttpRequest,
  parseCookie,
  sha256Hex,
} from "@/lib/community/admin-auth";
import { getCommunityKv } from "@/lib/community/kv";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const token = parseCookie(request.headers.get("cookie"), ADMIN_SESSION_COOKIE);
    if (token) {
      const { kv } = await getCommunityKv();
      const hash = await sha256Hex(token);
      await kv.delete?.(`${ADMIN_SESSION_KV_PREFIX}${hash}`);
    }
  } catch {
    // Still clear client cookie
  }

  const secure = !isLocalHttpRequest(request);
  return NextResponse.json(
    { ok: true },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": buildSessionCookieHeader("", 0, secure),
      },
    }
  );
}
