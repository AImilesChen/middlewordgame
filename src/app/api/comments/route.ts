import { NextResponse } from "next/server";
import dailyPuzzlesData from "../../../../public/data/daily-puzzles-v1.json";
import { getCommunityKv, type MinimalKVNamespace } from "@/lib/community/kv";
import {
  COMMENTS_KV_KEY,
  containsWholeWord,
  detectSpamOrLinks,
  generateEditToken,
  MAX_STORED_COMMENTS,
  MODERATION_SETTINGS_KEY,
  normalizeStoredComment,
  safeEqual,
  sanitizeCommentText,
  toPublicComment,
  type ModerationSettings,
  type StoredComment,
} from "@/lib/community/moderation";
import { getUtcDateString } from "@/lib/puzzle-generator";
import type { DailyPuzzlesPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

const dailyPayload = dailyPuzzlesData as unknown as DailyPuzzlesPayload;

async function readStoredComments(kv: MinimalKVNamespace): Promise<StoredComment[]> {
  const raw = await kv.get(COMMENTS_KV_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeStoredComment)
      .filter((item): item is StoredComment => item !== null);
  } catch {
    return [];
  }
}

async function readModerationSettings(kv: MinimalKVNamespace): Promise<ModerationSettings> {
  const raw = await kv.get(MODERATION_SETTINGS_KEY);
  if (!raw) return { requireApproval: true };
  try {
    const parsed = JSON.parse(raw) as Partial<ModerationSettings>;
    return { requireApproval: parsed.requireApproval !== false };
  } catch {
    return { requireApproval: true };
  }
}

function parseAuthorTokens(request: Request): Record<string, string> {
  const header = request.headers.get("x-author-tokens");
  if (!header || header.length > 4096) return {};
  try {
    const parsed = JSON.parse(header) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string" && v.length <= 64) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function filterVisibleForClient(
  all: StoredComment[],
  authorTokens: Record<string, string>
) {
  return all
    .map((c) => {
      const token = authorTokens[c.id];
      const isOwner = Boolean(token && c.editToken && safeEqual(token, c.editToken));
      if (c.status === "approved" || isOwner) {
        return toPublicComment(c, isOwner);
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
}

function validateMessageContent(name: string, message: string): string | null {
  if (message.length < 3) {
    return "Please write at least 3 characters before posting.";
  }
  if (message.length > 400) {
    return "Comment must be 400 characters or fewer.";
  }
  const spamName = name ? detectSpamOrLinks(name) : null;
  if (spamName) return spamName;

  const spamMsg = detectSpamOrLinks(message);
  if (spamMsg) return spamMsg;

  const todayUtc = getUtcDateString(new Date());
  const todayPuzzle = dailyPayload.puzzles?.[todayUtc];
  if (todayPuzzle?.target && containsWholeWord(message, todayPuzzle.target)) {
    return "Spoiler detected! Please share your strategy or closest guess without posting today's hidden word.";
  }

  return null;
}

export async function GET(request: Request) {
  try {
    const { kv } = await getCommunityKv();
    const [all, settings] = await Promise.all([
      readStoredComments(kv),
      readModerationSettings(kv),
    ]);
    const authorTokens = parseAuthorTokens(request);
    const visible = filterVisibleForClient(all, authorTokens);
    const approvedCount = all.filter((c) => c.status === "approved").length;

    return NextResponse.json(
      {
        comments: visible,
        total: approvedCount,
        requireApproval: settings.requireApproval,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { comments: [], total: 0, requireApproval: true },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      message?: string;
      website?: string; // Honeypot field
    };

    // Silent honeypot trap for automated spam bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        {
          comment: {
            id: "c-ok",
            name: "Player",
            message: "",
            dateUtc: getUtcDateString(new Date()),
            createdAt: new Date().toISOString(),
            status: "pending",
          },
          requireApproval: true,
        },
        { status: 201 }
      );
    }

    const nameRaw = typeof body.name === "string" ? sanitizeCommentText(body.name) : "";
    const messageRaw = typeof body.message === "string" ? sanitizeCommentText(body.message) : "";
    const displayName = (nameRaw || "Anonymous Player").slice(0, 32);

    const contentErr = validateMessageContent(displayName, messageRaw);
    if (contentErr) {
      return NextResponse.json({ error: contentErr }, { status: 400 });
    }

    const { kv } = await getCommunityKv();
    const clientIp =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    if (clientIp !== "unknown") {
      // 1 comment per 60s
      const shortRateKey = `rate:comment:60s:${clientIp}`;
      if (await kv.get(shortRateKey)) {
        return NextResponse.json(
          { error: "Please wait a minute before posting another comment." },
          { status: 429 }
        );
      }
      // Max 5 comments per 24h per IP
      const todayKey = `rate:comment:day:${getUtcDateString(new Date())}:${clientIp}`;
      const dayCountRaw = await kv.get(todayKey);
      const dayCount = dayCountRaw ? Number.parseInt(dayCountRaw, 10) : 0;
      if (dayCount >= 5) {
        return NextResponse.json(
          { error: "Daily comment limit reached (5 per day). Please come back tomorrow." },
          { status: 429 }
        );
      }

      await kv.put(shortRateKey, "1", { expirationTtl: 60 });
      await kv.put(todayKey, String(dayCount + 1), { expirationTtl: 86_400 });
    }

    const [existing, settings] = await Promise.all([
      readStoredComments(kv),
      readModerationSettings(kv),
    ]);

    // Block exact duplicate flood spam
    const lowerMsg = messageRaw.toLowerCase();
    if (existing.slice(0, 20).some((c) => c.message.toLowerCase() === lowerMsg)) {
      return NextResponse.json(
        { error: "This exact comment was already submitted recently." },
        { status: 400 }
      );
    }

    const todayUtc = getUtcDateString(new Date());
    const editToken = generateEditToken();
    const entry: StoredComment = {
      id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: displayName,
      message: messageRaw,
      dateUtc: todayUtc,
      createdAt: new Date().toISOString(),
      status: settings.requireApproval ? "pending" : "approved",
      editToken,
    };

    const next = [entry, ...existing].slice(0, MAX_STORED_COMMENTS);
    await kv.put(COMMENTS_KV_KEY, JSON.stringify(next));

    const authorTokens = { ...parseAuthorTokens(request), [entry.id]: editToken };
    const visible = filterVisibleForClient(next, authorTokens);
    const approvedCount = next.filter((c) => c.status === "approved").length;

    return NextResponse.json(
      {
        comment: toPublicComment(entry, true),
        editToken,
        comments: visible,
        total: approvedCount,
        requireApproval: settings.requireApproval,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save your comment right now. Please try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      id?: string;
      editToken?: string;
      name?: string;
      message?: string;
    };

    if (!body.id || !body.editToken) {
      return NextResponse.json({ error: "Missing comment ID or authorization token." }, { status: 400 });
    }

    const { kv } = await getCommunityKv();
    const [existing, settings] = await Promise.all([
      readStoredComments(kv),
      readModerationSettings(kv),
    ]);

    const idx = existing.findIndex((c) => c.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Comment not found." }, { status: 404 });
    }

    const target = existing[idx];
    if (!target.editToken || !safeEqual(target.editToken, body.editToken)) {
      return NextResponse.json({ error: "You do not have permission to edit this comment." }, { status: 403 });
    }

    const nextName =
      typeof body.name === "string"
        ? (sanitizeCommentText(body.name) || "Anonymous Player").slice(0, 32)
        : target.name;
    const nextMessage =
      typeof body.message === "string" ? sanitizeCommentText(body.message) : target.message;

    const contentErr = validateMessageContent(nextName, nextMessage);
    if (contentErr) {
      return NextResponse.json({ error: contentErr }, { status: 400 });
    }

    const updated: StoredComment = {
      ...target,
      name: nextName,
      message: nextMessage,
      updatedAt: new Date().toISOString(),
      // If pre-moderation is enabled, edited comments return to pending review to prevent link-swap abuse
      status: settings.requireApproval ? "pending" : "approved",
    };

    const next = [...existing];
    next[idx] = updated;
    await kv.put(COMMENTS_KV_KEY, JSON.stringify(next));

    const authorTokens = { ...parseAuthorTokens(request), [updated.id]: body.editToken };
    const visible = filterVisibleForClient(next, authorTokens);
    const approvedCount = next.filter((c) => c.status === "approved").length;

    return NextResponse.json(
      {
        comment: toPublicComment(updated, true),
        comments: visible,
        total: approvedCount,
        requireApproval: settings.requireApproval,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Could not update comment." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      id?: string;
      editToken?: string;
    };

    if (!body.id || !body.editToken) {
      return NextResponse.json({ error: "Missing comment ID or authorization token." }, { status: 400 });
    }

    const { kv } = await getCommunityKv();
    const existing = await readStoredComments(kv);
    const target = existing.find((c) => c.id === body.id);
    if (!target) {
      return NextResponse.json({ error: "Comment not found." }, { status: 404 });
    }

    if (!target.editToken || !safeEqual(target.editToken, body.editToken)) {
      return NextResponse.json({ error: "You do not have permission to delete this comment." }, { status: 403 });
    }

    const next = existing.filter((c) => c.id !== body.id);
    await kv.put(COMMENTS_KV_KEY, JSON.stringify(next));

    const authorTokens = parseAuthorTokens(request);
    delete authorTokens[body.id];
    const visible = filterVisibleForClient(next, authorTokens);
    const approvedCount = next.filter((c) => c.status === "approved").length;

    return NextResponse.json(
      {
        deletedId: body.id,
        comments: visible,
        total: approvedCount,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Could not delete comment." }, { status: 500 });
  }
}
