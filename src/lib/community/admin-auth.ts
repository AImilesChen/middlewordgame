import { getCommentsAdminKey, getCommunityKv } from "@/lib/community/kv";
import { safeEqual } from "@/lib/community/moderation";

export const ADMIN_ALLOWED_EMAIL = "veryhappygou@gmail.com";
export const ADMIN_FROM_EMAIL = "hello@middlewordgame.win";
export const ADMIN_SESSION_COOKIE = "mw_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days
export const ADMIN_OTP_TTL_SECONDS = 60 * 10; // 10 minutes
export const ADMIN_OTP_RATE_LIMIT_SECONDS = 60; // Cloudflare KV minimum expirationTtl is 60s

export const ADMIN_OTP_KV_KEY = "admin:auth:otp:v1";
export const ADMIN_OTP_RATE_KV_KEY = "admin:auth:otp-rate:v1";
export const ADMIN_SESSION_KV_PREFIX = "admin:auth:session:v1:";

export interface StoredOtpRecord {
  codeHash: string;
  attempts: number;
  createdAt: string;
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateOtpCode(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(buf[0] % 1_000_000).padStart(6, "0");
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function parseCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function isLocalHttpRequest(request: Request): boolean {
  try {
    const url = new URL(request.url);
    return url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

export function buildSessionCookieHeader(
  token: string,
  maxAgeSeconds: number,
  secure: boolean
): string {
  const attrs = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) attrs.push("Secure");
  return attrs.join("; ");
}

export function isAllowedAdminEmail(email: string): boolean {
  return safeEqual(email.trim().toLowerCase(), ADMIN_ALLOWED_EMAIL);
}

export async function authorizeAdminRequest(request: Request): Promise<{
  ok: boolean;
  email?: string;
  method?: "cookie" | "key";
}> {
  // 1. Check HttpOnly session cookie (primary email-OTP login)
  const sessionToken = parseCookie(request.headers.get("cookie"), ADMIN_SESSION_COOKIE);
  if (sessionToken && sessionToken.length >= 32 && sessionToken.length <= 128) {
    const { kv } = await getCommunityKv();
    const tokenHash = await sha256Hex(sessionToken);
    const stored = await kv.get(`${ADMIN_SESSION_KV_PREFIX}${tokenHash}`);
    if (stored) {
      return { ok: true, email: ADMIN_ALLOWED_EMAIL, method: "cookie" };
    }
  }

  // 2. Fallback: x-admin-key secret header
  const secret = await getCommentsAdminKey();
  const provided = request.headers.get("x-admin-key") ?? "";
  if (secret && provided && safeEqual(provided, secret)) {
    return { ok: true, email: ADMIN_ALLOWED_EMAIL, method: "key" };
  }

  return { ok: false };
}

export function buildOtpEmailRaw(code: string): string {
  const messageId = `<${crypto.randomUUID()}@middlewordgame.win>`;
  const dateHeader = new Date().toUTCString();
  return [
    `From: MiddleWordGame Admin <${ADMIN_FROM_EMAIL}>`,
    `To: ${ADMIN_ALLOWED_EMAIL}`,
    `Subject: MiddleWordGame Admin Login Code: ${code}`,
    `Message-ID: ${messageId}`,
    `Date: ${dateHeader}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset="utf-8"`,
    `Content-Transfer-Encoding: 8bit`,
    ``,
    `Your MiddleWordGame admin login code is:`,
    ``,
    `    ${code}`,
    ``,
    `Enter this 6-digit code at https://middlewordgame.win/admin`,
    `This code expires in 10 minutes and can only be used once.`,
    ``,
    `If you did not request this code, you can safely ignore this email.`,
  ].join("\r\n");
}
