import { describe, expect, it } from "vitest";
import {
  ADMIN_SESSION_TTL_SECONDS,
  buildOtpEmailRaw,
  buildSessionCookieHeader,
  generateOtpCode,
  isAllowedAdminEmail,
  parseCookie,
} from "../src/lib/community/admin-auth";
import {
  containsWholeWord,
  detectSpamOrLinks,
  generateEditToken,
  normalizeStoredComment,
  safeEqual,
  sanitizeCommentText,
  toPublicComment,
  type StoredComment,
} from "../src/lib/community/moderation";

describe("comment moderation & anti-spam rules", () => {
  it("blocks explicit HTTP/HTTPS and www URLs", () => {
    expect(detectSpamOrLinks("Visit https://spam.example.com for free coins")).not.toBeNull();
    expect(detectSpamOrLinks("Check http://evil.net right now")).not.toBeNull();
    expect(detectSpamOrLinks("Go to www.my-promo-site.org")).not.toBeNull();
  });

  it("blocks bare domains and obfuscated link tricks", () => {
    expect(detectSpamOrLinks("Free bonus at bestslots.com today")).not.toBeNull();
    expect(detectSpamOrLinks("Click deal.xyz for discount")).not.toBeNull();
    expect(detectSpamOrLinks("Join t.me/spamchannel")).not.toBeNull();
    expect(detectSpamOrLinks("Visit promo [dot] com")).not.toBeNull();
    expect(detectSpamOrLinks("Check out my site dot net")).not.toBeNull();
  });

  it("blocks emails and social handles", () => {
    expect(detectSpamOrLinks("Contact me at spammer@gmail.com")).not.toBeNull();
    expect(detectSpamOrLinks("Follow @spambot_123 for answers")).not.toBeNull();
  });

  it("blocks repeated character floods and spam keywords", () => {
    expect(detectSpamOrLinks("aaaaaaaaaaaaaaa")).not.toBeNull();
    expect(detectSpamOrLinks("Best online casino bonus")).not.toBeNull();
    expect(detectSpamOrLinks("Buy cheap backlink packages")).not.toBeNull();
  });

  it("allows clean English and Chinese player strategy comments", () => {
    expect(
      detectSpamOrLinks("Solved in 5 guesses! Starting right near the middle of the A-section helped.")
    ).toBeNull();
    expect(
      detectSpamOrLinks("今天用了6次猜中，二分法真的很好用，推荐先试中间字母！")
    ).toBeNull();
  });

  it("detects today's answer only as a whole word (case-insensitive)", () => {
    expect(containsWholeWord("I guessed COMPASS in 4 tries", "compass")).toBe(true);
    expect(containsWholeWord("My closest word was encompass", "compass")).toBe(false);
    expect(containsWholeWord("Solved in 4 guesses!", "compass")).toBe(false);
  });

  it("sanitizes HTML angle brackets and control characters", () => {
    expect(sanitizeCommentText("  <script>alert(1)</script>  nice\n\tgame  ")).toBe(
      "scriptalert(1)/script nice game"
    );
  });

  it("compares tokens in constant-time style with safeEqual", () => {
    const token = generateEditToken();
    expect(token).toHaveLength(32);
    expect(safeEqual(token, token)).toBe(true);
    expect(safeEqual(token, token.slice(0, -1) + (token.endsWith("0") ? "1" : "0"))).toBe(false);
    expect(safeEqual("", "")).toBe(false);
  });

  it("never exposes editToken in public comment payloads", () => {
    const stored: StoredComment = {
      id: "c-1",
      name: "Alice",
      message: "Great puzzle today!",
      dateUtc: "2026-12-07",
      createdAt: "2026-12-07T08:00:00.000Z",
      status: "pending",
      editToken: "super-secret-token-123",
    };

    const pub = toPublicComment(stored, true);
    expect(pub.isOwner).toBe(true);
    expect(pub.status).toBe("pending");
    expect("editToken" in pub).toBe(false);
  });

  it("normalizes legacy comments safely as approved", () => {
    const normalized = normalizeStoredComment({
      id: "c-legacy",
      name: "Legacy Player",
      message: "Old comment",
      dateUtc: "2026-12-06",
      createdAt: "2026-12-06T10:00:00.000Z",
    });
    expect(normalized).not.toBeNull();
    expect(normalized?.status).toBe("approved");
    expect(normalized?.editToken).toBe("");
  });
});

describe("admin email OTP auth helpers", () => {
  it("authorizes only the configured admin email (case-insensitive)", () => {
    expect(isAllowedAdminEmail("veryhappygou@gmail.com")).toBe(true);
    expect(isAllowedAdminEmail("  VeryHappyGou@Gmail.com ")).toBe(true);
    expect(isAllowedAdminEmail("hello@middlewordgame.win")).toBe(false);
    expect(isAllowedAdminEmail("attacker@example.com")).toBe(false);
  });

  it("generates 6-digit numeric OTP codes and valid RFC 5322 emails", () => {
    const code = generateOtpCode();
    expect(code).toMatch(/^\d{6}$/);
    const raw = buildOtpEmailRaw(code);
    expect(raw).toContain("From: MiddleWordGame Admin <hello@middlewordgame.win>");
    expect(raw).toContain("To: veryhappygou@gmail.com");
    expect(raw).toContain(code);
  });

  it("parses cookies and builds HttpOnly Secure session headers with 90-day TTL", () => {
    expect(ADMIN_SESSION_TTL_SECONDS).toBe(60 * 60 * 24 * 90);
    const header = buildSessionCookieHeader("abc123", ADMIN_SESSION_TTL_SECONDS, true);
    expect(header).toContain("mw_admin_session=abc123");
    expect(header).toContain("Max-Age=7776000");
    expect(header).toContain("HttpOnly");
    expect(header).toContain("Secure");
    expect(header).toContain("SameSite=Lax");
    expect(parseCookie("foo=bar; mw_admin_session=abc123; theme=dark", "mw_admin_session")).toBe(
      "abc123"
    );
  });
});
