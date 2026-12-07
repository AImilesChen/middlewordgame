import { NextResponse } from "next/server";
import {
  ADMIN_ALLOWED_EMAIL,
  ADMIN_OTP_KV_KEY,
  ADMIN_OTP_TTL_SECONDS,
  ADMIN_SESSION_KV_PREFIX,
  ADMIN_SESSION_TTL_SECONDS,
  buildSessionCookieHeader,
  generateSessionToken,
  isAllowedAdminEmail,
  isLocalHttpRequest,
  sha256Hex,
  type StoredOtpRecord,
} from "@/lib/community/admin-auth";
import { getCommunityKv } from "@/lib/community/kv";
import { safeEqual } from "@/lib/community/moderation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      code?: string;
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.replace(/\s+/g, "") : "";

    if (!email || !isAllowedAdminEmail(email)) {
      return NextResponse.json(
        { error: "This email is not authorized for admin access." },
        { status: 403 }
      );
    }

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit code from your email." },
        { status: 400 }
      );
    }

    const { kv } = await getCommunityKv();
    const raw = await kv.get(ADMIN_OTP_KV_KEY);
    if (!raw) {
      return NextResponse.json(
        { error: "Code expired or not requested. Please request a new login code." },
        { status: 400 }
      );
    }

    let stored: StoredOtpRecord;
    try {
      stored = JSON.parse(raw) as StoredOtpRecord;
    } catch {
      await kv.delete?.(ADMIN_OTP_KV_KEY);
      return NextResponse.json(
        { error: "Invalid verification state. Please request a new code." },
        { status: 400 }
      );
    }

    if (stored.attempts >= 5) {
      await kv.delete?.(ADMIN_OTP_KV_KEY);
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new login code." },
        { status: 429 }
      );
    }

    const providedHash = await sha256Hex(code);
    if (!safeEqual(providedHash, stored.codeHash)) {
      const nextRecord: StoredOtpRecord = {
        ...stored,
        attempts: stored.attempts + 1,
      };
      await kv.put(ADMIN_OTP_KV_KEY, JSON.stringify(nextRecord), {
        expirationTtl: ADMIN_OTP_TTL_SECONDS,
      });
      return NextResponse.json(
        { error: "Incorrect code. Please check your inbox and try again." },
        { status: 401 }
      );
    }

    // Valid OTP — consume immediately (single-use)
    await kv.delete?.(ADMIN_OTP_KV_KEY);

    const sessionToken = generateSessionToken();
    const sessionHash = await sha256Hex(sessionToken);
    await kv.put(
      `${ADMIN_SESSION_KV_PREFIX}${sessionHash}`,
      JSON.stringify({ email: ADMIN_ALLOWED_EMAIL, createdAt: new Date().toISOString() }),
      { expirationTtl: ADMIN_SESSION_TTL_SECONDS }
    );

    const secure = !isLocalHttpRequest(request);
    const cookieHeader = buildSessionCookieHeader(sessionToken, ADMIN_SESSION_TTL_SECONDS, secure);

    return NextResponse.json(
      { ok: true, email: ADMIN_ALLOWED_EMAIL },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": cookieHeader,
        },
      }
    );
  } catch {
    return NextResponse.json({ error: "Could not verify login code." }, { status: 500 });
  }
}
