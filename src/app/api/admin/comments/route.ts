import { NextResponse } from "next/server";
import { getCommentsAdminKey, getCommunityKv, type MinimalKVNamespace } from "@/lib/community/kv";
import {
  COMMENTS_KV_KEY,
  MODERATION_SETTINGS_KEY,
  normalizeStoredComment,
  safeEqual,
  sanitizeCommentText,
  toPublicComment,
  type ModerationSettings,
  type StoredComment,
} from "@/lib/community/moderation";

export const dynamic = "force-dynamic";

async function authorizeAdmin(request: Request): Promise<boolean> {
  const secret = await getCommentsAdminKey();
  if (!secret) return false;
  const provided = request.headers.get("x-admin-key") ?? "";
  return safeEqual(provided, secret);
}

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

async function readSettings(kv: MinimalKVNamespace): Promise<ModerationSettings> {
  const raw = await kv.get(MODERATION_SETTINGS_KEY);
  if (!raw) return { requireApproval: true };
  try {
    const parsed = JSON.parse(raw) as Partial<ModerationSettings>;
    return { requireApproval: parsed.requireApproval !== false };
  } catch {
    return { requireApproval: true };
  }
}

export async function GET(request: Request) {
  if (!(await authorizeAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { kv } = await getCommunityKv();
  const [all, settings] = await Promise.all([readStoredComments(kv), readSettings(kv)]);

  return NextResponse.json(
    {
      comments: all.map((c) => toPublicComment(c, false)),
      settings,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  if (!(await authorizeAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: "approve" | "hide" | "edit" | "set_mode";
    id?: string;
    name?: string;
    message?: string;
    requireApproval?: boolean;
  };

  const { kv } = await getCommunityKv();

  if (body.action === "set_mode") {
    const nextSettings: ModerationSettings = {
      requireApproval: body.requireApproval !== false,
    };
    await kv.put(MODERATION_SETTINGS_KEY, JSON.stringify(nextSettings));
    const all = await readStoredComments(kv);
    return NextResponse.json({
      comments: all.map((c) => toPublicComment(c, false)),
      settings: nextSettings,
    });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Missing comment id." }, { status: 400 });
  }

  const [all, settings] = await Promise.all([readStoredComments(kv), readSettings(kv)]);
  const idx = all.findIndex((c) => c.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Comment not found." }, { status: 404 });
  }

  const current = all[idx];
  let updated: StoredComment = current;

  if (body.action === "approve") {
    updated = { ...current, status: "approved", updatedAt: new Date().toISOString() };
  } else if (body.action === "hide") {
    updated = { ...current, status: "pending", updatedAt: new Date().toISOString() };
  } else if (body.action === "edit") {
    const cleanName =
      typeof body.name === "string"
        ? (sanitizeCommentText(body.name) || "Anonymous Player").slice(0, 32)
        : current.name;
    const cleanMsg =
      typeof body.message === "string"
        ? sanitizeCommentText(body.message).slice(0, 400)
        : current.message;
    if (cleanMsg.length < 1) {
      return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
    }
    updated = {
      ...current,
      name: cleanName,
      message: cleanMsg,
      updatedAt: new Date().toISOString(),
    };
  } else {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const next = [...all];
  next[idx] = updated;
  await kv.put(COMMENTS_KV_KEY, JSON.stringify(next));

  return NextResponse.json({
    comments: next.map((c) => toPublicComment(c, false)),
    settings,
  });
}

export async function DELETE(request: Request) {
  if (!(await authorizeAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    action?: "clear_pending" | "clear_all";
  };

  const { kv } = await getCommunityKv();
  const [all, settings] = await Promise.all([readStoredComments(kv), readSettings(kv)]);

  let next: StoredComment[];
  if (body.action === "clear_pending") {
    next = all.filter((c) => c.status !== "pending");
  } else if (body.action === "clear_all") {
    next = [];
  } else if (body.id) {
    next = all.filter((c) => c.id !== body.id);
  } else {
    return NextResponse.json({ error: "Missing id or action." }, { status: 400 });
  }

  await kv.put(COMMENTS_KV_KEY, JSON.stringify(next));
  return NextResponse.json({
    comments: next.map((c) => toPublicComment(c, false)),
    settings,
  });
}
