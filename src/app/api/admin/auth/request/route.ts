import { NextResponse } from "next/server";
import {
  ADMIN_ALLOWED_EMAIL,
  ADMIN_FROM_EMAIL,
  ADMIN_OTP_KV_KEY,
  ADMIN_OTP_RATE_KV_KEY,
  ADMIN_OTP_RATE_LIMIT_SECONDS,
  ADMIN_OTP_TTL_SECONDS,
  buildOtpEmailRaw,
  generateOtpCode,
  isAllowedAdminEmail,
  sha256Hex,
  type StoredOtpRecord,
} from "@/lib/community/admin-auth";
import { getAdminEmailBinding, getCommunityKv } from "@/lib/community/kv";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { email?: string };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !isAllowedAdminEmail(email)) {
      return NextResponse.json(
        { error: "This email is not authorized for admin access." },
        { status: 403 }
      );
    }

    const { kv } = await getCommunityKv();
    if (await kv.get(ADMIN_OTP_RATE_KV_KEY)) {
      return NextResponse.json(
        { error: "A login code was just sent. Please wait 60 seconds before requesting another." },
        { status: 429 }
      );
    }

    const emailBinding = await getAdminEmailBinding();
    if (!emailBinding) {
      return NextResponse.json(
        { error: "Email delivery binding is unavailable in this environment." },
        { status: 503 }
      );
    }

    const code = generateOtpCode();
    const record: StoredOtpRecord = {
      codeHash: await sha256Hex(code),
      attempts: 0,
      createdAt: new Date().toISOString(),
    };

    await kv.put(ADMIN_OTP_KV_KEY, JSON.stringify(record), {
      expirationTtl: ADMIN_OTP_TTL_SECONDS,
    });
    await kv.put(ADMIN_OTP_RATE_KV_KEY, "1", {
      expirationTtl: ADMIN_OTP_RATE_LIMIT_SECONDS,
    });

    try {
      const { EmailMessage } = await import(/* webpackIgnore: true */ "cloudflare:email");
      const raw = buildOtpEmailRaw(code);
      const msg = new EmailMessage(ADMIN_FROM_EMAIL, ADMIN_ALLOWED_EMAIL, raw);
      await emailBinding.send(msg);
    } catch (err) {
      // Clear rate limit so the owner can retry immediately once destination is verified
      await kv.delete?.(ADMIN_OTP_RATE_KV_KEY);
      const detail = err instanceof Error ? err.message : String(err ?? "");
      const needsVerify = /not verified|destination/i.test(detail);
      return NextResponse.json(
        {
          error: needsVerify
            ? "Please click the Cloudflare Email Routing verification link sent to veryhappygou@gmail.com first, then request a login code again."
            : `Could not send login email right now (${detail || "delivery error"}). Please make sure veryhappygou@gmail.com is verified in Cloudflare Email Routing and try again.`,
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { ok: true, message: "A 6-digit login code has been sent to your email." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not process login code request." },
      { status: 500 }
    );
  }
}
