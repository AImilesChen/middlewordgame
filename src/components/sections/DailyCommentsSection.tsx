"use client";

import { useEffect, useState } from "react";
import { IconAlert, IconCheck } from "@/components/game/Icons";

interface CommentItem {
  id: string;
  name: string;
  message: string;
  dateUtc: string;
  createdAt: string;
}

function formatRelativeDate(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60_000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")} UTC`;
}

export function DailyCommentsSection() {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/comments", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { comments?: CommentItem[] } | null) => {
        if (!active) return;
        if (Array.isArray(data?.comments)) {
          setComments(data.comments);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccessNotice(false);

    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setError("Please write at least 3 characters before posting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), message: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        comments?: CommentItem[];
      };

      if (!res.ok) {
        setError(data.error ?? "Could not post your comment right now.");
        return;
      }

      if (Array.isArray(data.comments)) {
        setComments(data.comments);
      }
      setMessage("");
      setSuccessNotice(true);
      window.setTimeout(() => setSuccessNotice(false), 3500);
    } catch {
      setError("Network error while posting comment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            What was your closest guess?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
            Finished today&apos;s puzzle? Share a spoiler-free strategy note or how many guesses it
            took—our automatic spoiler filter blocks today&apos;s hidden word so everyone can play
            fairly.
          </p>
        </div>

        <span className="inline-flex min-h-10 shrink-0 items-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-semibold text-[#4A6359] tabular-nums">
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      {/* Comment Composer Card */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xs sm:p-6"
        noValidate
      >
        <div>
          <label htmlFor="comment-name" className="block text-sm font-bold text-[#172D24]">
            Name (optional)
          </label>
          <input
            id="comment-name"
            type="text"
            maxLength={32}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your nickname"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-[#D5E1DA] bg-[#F3F6F4]/50 px-4 text-base text-[#172D24] placeholder:text-[#6B8278] focus:border-[#267653] focus:bg-white"
          />
        </div>

        <div className="mt-4">
          <label htmlFor="comment-message" className="block text-sm font-bold text-[#172D24]">
            Leave a spoiler-free comment
          </label>
          <textarea
            id="comment-message"
            rows={4}
            maxLength={400}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Share your opening midpoint, closest guess, or how you narrowed down the alphabet…"
            className="mt-1.5 w-full rounded-xl border border-[#D5E1DA] bg-[#F3F6F4]/50 p-4 text-base text-[#172D24] placeholder:text-[#6B8278] focus:border-[#267653] focus:bg-white"
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl bg-[#FEF3F2] px-3.5 py-2.5 text-sm font-semibold text-[#B42318]"
          >
            <IconAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </p>
        ) : null}

        {successNotice ? (
          <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#E8F5EE] px-3.5 py-2.5 text-sm font-semibold text-[#267653]">
            <IconCheck className="h-4 w-4 shrink-0" />
            <span>Comment posted! Thanks for sharing without spoilers.</span>
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#4A6359]">
            Please avoid spoilers, links, and personal information.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-[#172D24] px-6 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
          >
            <span>{submitting ? "Posting…" : "Post comment"}</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        {/* Comments List */}
        <div className="mt-6 border-t border-[#E5EDE8] pt-5">
          {loading ? (
            <p className="text-center text-sm text-[#4A6359]">Loading player notes…</p>
          ) : comments.length === 0 ? (
            <p className="text-center text-sm text-[#4A6359]">
              No comments yet. Be the first to share how you approached today&apos;s alphabet!
            </p>
          ) : (
            <ul className="space-y-4">
              {comments.map((c) => (
                <li
                  key={c.id}
                  className="rounded-xl border border-[#E5EDE8] bg-[#F3F6F4]/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-sm font-bold text-[#172D24]">
                      {c.name}
                    </span>
                    <span className="text-xs text-[#4A6359]">
                      {formatRelativeDate(c.createdAt)} · {c.dateUtc} UTC
                    </span>
                  </div>
                  <p className="mt-1.5 text-base leading-relaxed text-[#172D24]">{c.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </form>
    </div>
  );
}
