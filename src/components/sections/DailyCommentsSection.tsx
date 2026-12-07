"use client";

import { useCallback, useEffect, useState } from "react";
import { IconAlert, IconCheck } from "@/components/game/Icons";
import type { PublicComment } from "@/lib/community/moderation";

const AUTHOR_TOKENS_KEY = "mw:v1:comment-tokens";

function readAuthorTokens(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(AUTHOR_TOKENS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string" && v.length > 0 && v.length <= 64) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function saveAuthorTokens(tokens: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    // Keep the most recent 40 tokens to stay well within header limits
    const entries = Object.entries(tokens).slice(-40);
    window.localStorage.setItem(AUTHOR_TOKENS_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage quota / private mode failures
  }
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
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [approvedTotal, setApprovedTotal] = useState(0);
  const [requireApproval, setRequireApproval] = useState(true);
  const [authorTokens, setAuthorTokens] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  // Composer state
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot field
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Inline delete confirm state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setSuccessNotice(msg);
    window.setTimeout(() => {
      setSuccessNotice((curr) => (curr === msg ? null : curr));
    }, 5500);
  }, []);

  useEffect(() => {
    let active = true;
    const storedTokens = readAuthorTokens();
    setAuthorTokens(storedTokens);

    const headers: Record<string, string> = {};
    if (Object.keys(storedTokens).length > 0) {
      headers["x-author-tokens"] = JSON.stringify(storedTokens);
    }

    fetch("/api/comments", { cache: "no-store", headers })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            comments?: PublicComment[];
            total?: number;
            requireApproval?: boolean;
          } | null
        ) => {
          if (!active) return;
          if (Array.isArray(data?.comments)) {
            setComments(data.comments);
          }
          if (typeof data?.total === "number") {
            setApprovedTotal(data.total);
          }
          if (typeof data?.requireApproval === "boolean") {
            setRequireApproval(data.requireApproval);
          }
          setLoading(false);
        }
      )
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
    setSuccessNotice(null);

    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setError("Please write at least 3 characters before posting.");
      return;
    }

    setSubmitting(true);
    try {
      const currentTokens = readAuthorTokens();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (Object.keys(currentTokens).length > 0) {
        headers["x-author-tokens"] = JSON.stringify(currentTokens);
      }

      const res = await fetch("/api/comments", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: name.trim(),
          message: trimmed,
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        comment?: PublicComment;
        editToken?: string;
        comments?: PublicComment[];
        total?: number;
        requireApproval?: boolean;
      };

      if (!res.ok) {
        setError(data.error ?? "Could not post your comment right now.");
        return;
      }

      if (data.comment?.id && data.editToken) {
        const nextTokens = { ...currentTokens, [data.comment.id]: data.editToken };
        saveAuthorTokens(nextTokens);
        setAuthorTokens(nextTokens);
      }

      if (Array.isArray(data.comments)) {
        setComments(data.comments);
      }
      if (typeof data.total === "number") {
        setApprovedTotal(data.total);
      }
      if (typeof data.requireApproval === "boolean") {
        setRequireApproval(data.requireApproval);
      }

      setMessage("");
      setWebsite("");

      const isPending = data.comment?.status === "pending" || data.requireApproval;
      showNotice(
        isPending
          ? "Submitted! Your comment is awaiting moderation and is visible only to you until approved."
          : "Comment posted! Thanks for sharing without spoilers."
      );
    } catch {
      setError("Network error while posting comment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (comment: PublicComment) => {
    setEditingId(comment.id);
    setEditName(comment.name === "Anonymous Player" ? "" : comment.name);
    setEditMessage(comment.message);
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditMessage("");
    setEditError(null);
  };

  const handleSaveEdit = async (id: string) => {
    if (savingEdit) return;
    const token = authorTokens[id];
    if (!token) {
      setEditError("Edit token missing in this browser.");
      return;
    }

    const trimmed = editMessage.trim();
    if (trimmed.length < 3) {
      setEditError("Please write at least 3 characters.");
      return;
    }

    setSavingEdit(true);
    setEditError(null);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "x-author-tokens": JSON.stringify(authorTokens),
      };
      const res = await fetch("/api/comments", {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          id,
          editToken: token,
          name: editName.trim(),
          message: trimmed,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        comment?: PublicComment;
        comments?: PublicComment[];
        total?: number;
        requireApproval?: boolean;
      };

      if (!res.ok) {
        setEditError(data.error ?? "Could not update comment.");
        return;
      }

      if (Array.isArray(data.comments)) {
        setComments(data.comments);
      }
      if (typeof data.total === "number") {
        setApprovedTotal(data.total);
      }
      if (typeof data.requireApproval === "boolean") {
        setRequireApproval(data.requireApproval);
      }

      cancelEdit();
      showNotice(
        data.comment?.status === "pending"
          ? "Comment updated and queued for review."
          : "Comment updated!"
      );
    } catch {
      setEditError("Network error while saving edit. Please try again.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    const token = authorTokens[id];
    if (!token) return;

    setDeletingId(id);
    setError(null);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "x-author-tokens": JSON.stringify(authorTokens),
      };
      const res = await fetch("/api/comments", {
        method: "DELETE",
        headers,
        body: JSON.stringify({ id, editToken: token }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        comments?: PublicComment[];
        total?: number;
      };

      if (!res.ok) {
        setError(data.error ?? "Could not delete comment.");
        return;
      }

      const nextTokens = { ...authorTokens };
      delete nextTokens[id];
      saveAuthorTokens(nextTokens);
      setAuthorTokens(nextTokens);

      if (Array.isArray(data.comments)) {
        setComments(data.comments);
      } else {
        setComments((prev) => prev.filter((c) => c.id !== id));
      }
      if (typeof data.total === "number") {
        setApprovedTotal(data.total);
      }

      setConfirmDeleteId(null);
      if (editingId === id) cancelEdit();
      showNotice("Your comment has been deleted.");
    } catch {
      setError("Network error while deleting comment. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const pendingOwnCount = comments.filter((c) => c.status === "pending").length;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            What was your closest guess?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
            Finished today&apos;s puzzle? Share a spoiler-free strategy note or how many guesses it
            took—our automatic filter blocks today&apos;s hidden word and external links so the
            board stays clean.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-10 shrink-0 items-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-semibold text-[#4A6359] tabular-nums">
            {approvedTotal} {approvedTotal === 1 ? "comment" : "comments"}
          </span>
          {pendingOwnCount > 0 ? (
            <span className="inline-flex min-h-10 shrink-0 items-center rounded-xl border border-[#F5D08A] bg-[#FEF8EB] px-3.5 text-xs font-semibold text-[#9A5B00] tabular-nums">
              {pendingOwnCount} pending review
            </span>
          ) : null}
        </div>
      </div>

      {/* Comment Composer + List Card */}
      <div className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xs sm:p-6">
        <form onSubmit={handleSubmit} noValidate>
          {/* Invisible Honeypot field for spam bots */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="comment-website">Website</label>
            <input
              id="comment-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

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
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="comment-message" className="block text-sm font-bold text-[#172D24]">
                Leave a spoiler-free comment
              </label>
              <span className="text-xs text-[#6B8278] tabular-nums">{message.length}/400</span>
            </div>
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
            <p
              role="status"
              className="mt-3 flex items-center gap-2 rounded-xl bg-[#E8F5EE] px-3.5 py-2.5 text-sm font-semibold text-[#267653]"
            >
              <IconCheck className="h-4 w-4 shrink-0" />
              <span>{successNotice}</span>
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#4A6359]">
              {requireApproval
                ? "Moderated board · Links, handles & spoilers are blocked. New notes appear after review."
                : "Please avoid spoilers, links, and personal information."}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-[#172D24] px-6 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
            >
              <span>{submitting ? "Submitting…" : "Post comment"}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>

        {/* Comments List */}
        <div className="mt-6 border-t border-[#E5EDE8] pt-5">
          {loading ? (
            <p className="text-center text-sm text-[#4A6359]">Loading player notes…</p>
          ) : comments.length === 0 ? (
            <p className="text-center text-sm text-[#4A6359]">
              No public comments yet. Be the first to share how you approached today&apos;s
              alphabet!
            </p>
          ) : (
            <ul className="space-y-4">
              {comments.map((c) => {
                const canManage = Boolean(c.isOwner && authorTokens[c.id]);
                const isEditing = editingId === c.id;
                const isConfirmingDelete = confirmDeleteId === c.id;
                const isPending = c.status === "pending";

                return (
                  <li
                    key={c.id}
                    className={`rounded-xl border p-4 ${
                      isPending
                        ? "border-[#F5D08A] bg-[#FEF8EB]/60"
                        : "border-[#E5EDE8] bg-[#F3F6F4]/60"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-[family-name:var(--font-display)] text-sm font-bold text-[#172D24]">
                          {c.name}
                        </span>
                        {c.isOwner ? (
                          <span className="rounded-md bg-[#E8F5EE] px-2 py-0.5 text-[11px] font-semibold text-[#267653]">
                            You
                          </span>
                        ) : null}
                        {isPending ? (
                          <span className="rounded-md border border-[#F5D08A] bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#9A5B00]">
                            Pending review · Only visible to you
                          </span>
                        ) : null}
                      </div>

                      <span className="text-xs text-[#4A6359]">
                        {formatRelativeDate(c.createdAt)} · {c.dateUtc} UTC
                        {c.updatedAt ? " · edited" : ""}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-3 space-y-3">
                        <input
                          type="text"
                          maxLength={32}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Your nickname (optional)"
                          aria-label="Edit nickname"
                          className="min-h-10 w-full rounded-lg border border-[#D5E1DA] bg-white px-3 text-sm text-[#172D24] focus:border-[#267653]"
                        />
                        <textarea
                          rows={3}
                          maxLength={400}
                          value={editMessage}
                          onChange={(e) => {
                            setEditMessage(e.target.value);
                            if (editError) setEditError(null);
                          }}
                          aria-label="Edit comment message"
                          className="w-full rounded-lg border border-[#D5E1DA] bg-white p-3 text-sm text-[#172D24] focus:border-[#267653]"
                        />
                        {editError ? (
                          <p role="alert" className="text-xs font-semibold text-[#B42318]">
                            {editError}
                          </p>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(c.id)}
                            className="inline-flex min-h-9 items-center rounded-lg bg-[#172D24] px-3.5 text-xs font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
                          >
                            {savingEdit ? "Saving…" : "Save changes"}
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={cancelEdit}
                            className="inline-flex min-h-9 items-center rounded-lg border border-[#D5E1DA] bg-white px-3.5 text-xs font-semibold text-[#4A6359] transition hover:bg-[#F3F6F4]"
                          >
                            Cancel
                          </button>
                          {requireApproval ? (
                            <span className="text-[11px] text-[#6B8278]">
                              Edited comments return to review.
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-1.5 whitespace-pre-wrap break-words text-base leading-relaxed text-[#172D24]">
                          {c.message}
                        </p>

                        {canManage ? (
                          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#E5EDE8]/80 pt-2.5">
                            <button
                              type="button"
                              onClick={() => startEdit(c)}
                              className="text-xs font-semibold text-[#267653] underline-offset-2 hover:underline"
                            >
                              Edit
                            </button>
                            {isConfirmingDelete ? (
                              <span className="inline-flex items-center gap-2">
                                <span className="text-xs text-[#B42318]">Delete this note?</span>
                                <button
                                  type="button"
                                  disabled={deletingId === c.id}
                                  onClick={() => handleDelete(c.id)}
                                  className="rounded-md bg-[#B42318] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#912018] disabled:opacity-60"
                                >
                                  {deletingId === c.id ? "Deleting…" : "Confirm"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-xs font-semibold text-[#4A6359] hover:text-[#172D24]"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(c.id)}
                                className="text-xs font-semibold text-[#B42318] underline-offset-2 hover:underline"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        ) : null}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
