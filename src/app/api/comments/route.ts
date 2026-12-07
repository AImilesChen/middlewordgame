import { NextResponse } from "next/server";
import dailyPuzzlesData from "../../../../public/data/daily-puzzles-v1.json";
import { getCommunityKv } from "@/lib/community/kv";
import { getUtcDateString } from "@/lib/puzzle-generator";
import type { DailyPuzzlesPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export interface CommunityComment {
  id: string;
  name: string;
  message: string;
  dateUtc: string;
  createdAt: string;
}

const COMMENTS_KEY = "comments:recent:v1";
const MAX_STORED_COMMENTS = 40;
const dailyPayload = dailyPuzzlesData as unknown as DailyPuzzlesPayload;

const BLOCKED_TERMS = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "cunt",
  "nigger",
  "faggot",
  "retard",
  "porn",
  "viagra",
  "casino",
  "crypto",
];

function sanitizeText(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function containsWholeWord(text: string, word: string): boolean {
  if (!word) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${escaped}\\b`, "i");
  return re.test(text);
}

function hasBlockedContent(text: string): boolean {
  const lower = text.toLowerCase();
  if (/https?:\/\/|www\./i.test(lower)) return true;
  return BLOCKED_TERMS.some((term) => containsWholeWord(lower, term));
}

async function readComments(): Promise<CommunityComment[]> {
  const { kv } = await getCommunityKv();
  const raw = await kv.get(COMMENTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CommunityComment[]) : [];
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const comments = await readComments();
    return NextResponse.json(
      { comments, total: comments.length },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ comments: [], total: 0 }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      message?: string;
    };

    const nameRaw = typeof body.name === "string" ? sanitizeText(body.name) : "";
    const messageRaw = typeof body.message === "string" ? sanitizeText(body.message) : "";

    if (messageRaw.length < 3) {
      return NextResponse.json(
        { error: "Please write at least 3 characters before posting." },
        { status: 400 }
      );
    }

    if (messageRaw.length > 400) {
      return NextResponse.json(
        { error: "Comment must be 400 characters or fewer." },
        { status: 400 }
      );
    }

    const displayName = (nameRaw || "Anonymous Player").slice(0, 32);

    if (hasBlockedContent(displayName) || hasBlockedContent(messageRaw)) {
      return NextResponse.json(
        { error: "Please keep comments friendly and avoid posting links or spam." },
        { status: 400 }
      );
    }

    // Automatic spoiler check against today's UTC Daily puzzle target
    const todayUtc = getUtcDateString(new Date());
    const todayPuzzle = dailyPayload.puzzles?.[todayUtc];
    if (todayPuzzle?.target && containsWholeWord(messageRaw, todayPuzzle.target)) {
      return NextResponse.json(
        {
          error:
            "Spoiler detected! Please share your strategy or closest guess without posting today's hidden word.",
        },
        { status: 400 }
      );
    }

    // Lightweight rate limit per IP (1 comment every 20 seconds)
    const { kv } = await getCommunityKv();
    const clientIp =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const rateKey = `rate:comment:${clientIp}`;
    if (clientIp !== "unknown") {
      const recent = await kv.get(rateKey);
      if (recent) {
        return NextResponse.json(
          { error: "Please wait a few seconds before posting another comment." },
          { status: 429 }
        );
      }
      await kv.put(rateKey, "1", { expirationTtl: 60 });
    }

    const existing = await readComments();
    const entry: CommunityComment = {
      id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: displayName,
      message: messageRaw,
      dateUtc: todayUtc,
      createdAt: new Date().toISOString(),
    };

    const next = [entry, ...existing].slice(0, MAX_STORED_COMMENTS);
    await kv.put(COMMENTS_KEY, JSON.stringify(next));

    return NextResponse.json(
      { comment: entry, comments: next, total: next.length },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save your comment right now. Please try again." },
      { status: 500 }
    );
  }
}
