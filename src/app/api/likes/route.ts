import { NextResponse } from "next/server";
import { getCommunityKv } from "@/lib/community/kv";

export const dynamic = "force-dynamic";

const LIKES_KEY = "likes:total:v1";

async function readLikesCount(): Promise<number> {
  const { kv } = await getCommunityKv();
  const raw = await kv.get(LIKES_KEY);
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export async function GET() {
  try {
    const count = await readLikesCount();
    return NextResponse.json(
      { count },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ count: 0 }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { action?: string };
    const action = body.action === "unlike" ? "unlike" : "like";

    const { kv } = await getCommunityKv();
    const current = await readLikesCount();
    const next = action === "unlike" ? Math.max(0, current - 1) : current + 1;
    await kv.put(LIKES_KEY, String(next));

    return NextResponse.json(
      { count: next },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not update like count right now." },
      { status: 500 }
    );
  }
}
