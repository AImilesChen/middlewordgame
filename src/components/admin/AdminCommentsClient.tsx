"use client";

import { useCallback, useEffect, useState } from "react";
import { IconAlert, IconCheck } from "@/components/game/Icons";
import type { ModerationSettings, PublicComment } from "@/lib/community/moderation";

const ADMIN_KEY_SESSION_STORAGE = "mw:admin:comments-key";

type FilterTab = "pending" | "approved" | "all";

function formatTimestamp(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return iso;
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

export function AdminCommentsClient() {
  const [adminKey, setAdminKey] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [comments, setComments] = useState<PublicComment[]>([]);
  const [settings, setSettings] = useState<ModerationSettings>({ requireApproval: true });
  const [tab, setTab] = useState<FilterTab>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");

  // Confirm delete / clear pending
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearPending, setConfirmClearPending] = useState(false);

  const flashNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === msg ? null : curr));
    }, 4000);
  }, []);

  const loadData = useCallback(async (key: string, silent = false) => {
    if (!silent) setLoading(true);
    setAuthError(null);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/comments", {
        cache: "no-store",
        headers: { "x-admin-key": key },
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setAdminKey("");
        try {
          window.sessionStorage.removeItem(ADMIN_KEY_SESSION_STORAGE);
        } catch {
          // ignore
        }
        setAuthError("Invalid admin key. Please check your COMMENTS_ADMIN_KEY secret.");
        return false;
      }
      if (!res.ok) {
        setActionError("Failed to load comments from server.");
        return false;
      }
      const data = (await res.json()) as {
        comments: PublicComment[];
        settings: ModerationSettings;
      };
      setComments(Array.isArray(data.comments) ? data.comments : []);
      if (data.settings) setSettings(data.settings);
      setAdminKey(key);
      setAuthenticated(true);
      try {
        window.sessionStorage.setItem(ADMIN_KEY_SESSION_STORAGE, key);
      } catch {
        // ignore
      }
      return true;
    } catch {
      setActionError("Network error while contacting moderation API.");
      return false;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(ADMIN_KEY_SESSION_STORAGE);
      if (saved) {
        void loadData(saved);
      }
    } catch {
      // ignore
    }
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setAuthError("Please enter the admin key.");
      return;
    }
    const ok = await loadData(trimmed);
    if (ok) setKeyInput("");
  };

  const handleSignOut = () => {
    setAuthenticated(false);
    setAdminKey("");
    setComments([]);
    setKeyInput("");
    setEditingId(null);
    setConfirmDeleteId(null);
    setConfirmClearPending(false);
    try {
      window.sessionStorage.removeItem(ADMIN_KEY_SESSION_STORAGE);
    } catch {
      // ignore
    }
  };

  const runAdminPatch = async (
    payload: Record<string, unknown>,
    busyKey: string,
    successMsg: string
  ) => {
    setBusyId(busyKey);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/comments", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        comments?: PublicComment[];
        settings?: ModerationSettings;
      };
      if (!res.ok) {
        setActionError(data.error ?? "Action failed.");
        return false;
      }
      if (Array.isArray(data.comments)) setComments(data.comments);
      if (data.settings) setSettings(data.settings);
      flashNotice(successMsg);
      return true;
    } catch {
      setActionError("Network error while performing moderation action.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const runAdminDelete = async (
    payload: Record<string, unknown>,
    busyKey: string,
    successMsg: string
  ) => {
    setBusyId(busyKey);
    setActionError(null);
    try {
      const res = await fetch("/api/admin/comments", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        comments?: PublicComment[];
        settings?: ModerationSettings;
      };
      if (!res.ok) {
        setActionError(data.error ?? "Delete failed.");
        return false;
      }
      if (Array.isArray(data.comments)) setComments(data.comments);
      if (data.settings) setSettings(data.settings);
      flashNotice(successMsg);
      return true;
    } catch {
      setActionError("Network error while deleting.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = comments.filter((c) => c.status === "pending").length;
  const approvedCount = comments.filter((c) => c.status === "approved").length;

  const filteredComments = comments.filter((c) => {
    if (tab === "pending") return c.status === "pending";
    if (tab === "approved") return c.status === "approved";
    return true;
  });

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 shadow-xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#267653]">
            Private Moderation Console
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Comment Moderation
          </h1>
          <p className="mt-2 text-sm text-[#4A6359]">
            Enter your Cloudflare Workers <code className="rounded bg-[#F3F6F4] px-1.5 py-0.5 text-xs">COMMENTS_ADMIN_KEY</code> to review, edit, or delete player comments.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-key-input" className="block text-sm font-bold text-[#172D24]">
                Admin Key
              </label>
              <input
                id="admin-key-input"
                type="password"
                autoComplete="current-password"
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  if (authError) setAuthError(null);
                }}
                placeholder="Paste admin key…"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-[#D5E1DA] bg-[#F3F6F4]/50 px-4 text-base text-[#172D24] focus:border-[#267653] focus:bg-white"
              />
            </div>

            {authError ? (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-[#FEF3F2] px-3.5 py-2.5 text-sm font-semibold text-[#B42318]"
              >
                <IconAlert className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#172D24] px-5 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
            >
              {loading ? "Verifying…" : "Sign in to Moderation"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl py-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#267653]">
            MiddleWordGame · Private Admin
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-[#172D24]">
            Comment Moderation
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadData(adminKey)}
            className="inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-semibold text-[#172D24] transition hover:bg-[#F3F6F4] disabled:opacity-60"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-semibold text-[#B42318] transition hover:bg-[#FEF3F2]"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Mode Toggle Card */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                settings.requireApproval ? "bg-[#267653]" : "bg-[#D97706]"
              }`}
            />
            <h2 className="text-base font-bold text-[#172D24]">
              {settings.requireApproval
                ? "Pre-Moderation Enabled (先审后发)"
                : "Auto-Publish Enabled (直接发布)"}
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#4A6359]">
            {settings.requireApproval
              ? "New and edited comments stay hidden from public visitors until you click Approve."
              : "New comments appear immediately after passing the automatic anti-link, rate-limit, and spoiler filters."}
          </p>
        </div>
        <button
          type="button"
          disabled={busyId === "mode"}
          onClick={() =>
            void runAdminPatch(
              { action: "set_mode", requireApproval: !settings.requireApproval },
              "mode",
              !settings.requireApproval
                ? "Switched to Pre-Moderation (先审后发)."
                : "Switched to Auto-Publish (直接发布)."
            )
          }
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-[#172D24] px-4 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
        >
          {busyId === "mode"
            ? "Saving…"
            : settings.requireApproval
              ? "Switch to Auto-Publish"
              : "Enable Pre-Moderation"}
        </button>
      </div>

      {/* Notices */}
      {actionError ? (
        <p
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm font-semibold text-[#B42318]"
        >
          <IconAlert className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </p>
      ) : null}

      {statusNotice ? (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl bg-[#E8F5EE] px-4 py-3 text-sm font-semibold text-[#267653]"
        >
          <IconCheck className="h-4 w-4 shrink-0" />
          <span>{statusNotice}</span>
        </p>
      ) : null}

      {/* Filter Tabs + Bulk Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#D5E1DA] bg-white p-1">
          {(
            [
              { id: "pending", label: "Pending", count: pendingCount },
              { id: "approved", label: "Approved", count: approvedCount },
              { id: "all", label: "All", count: comments.length },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === item.id
                  ? "bg-[#172D24] text-white"
                  : "text-[#4A6359] hover:text-[#172D24]"
              }`}
            >
              {item.label}{" "}
              <span className="ml-1 opacity-80 tabular-nums">({item.count})</span>
            </button>
          ))}
        </div>

        {pendingCount > 0 ? (
          confirmClearPending ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3 py-1.5">
              <span className="text-xs font-semibold text-[#B42318]">
                Delete all {pendingCount} pending?
              </span>
              <button
                type="button"
                disabled={busyId === "clear_pending"}
                onClick={async () => {
                  const ok = await runAdminDelete(
                    { action: "clear_pending" },
                    "clear_pending",
                    "Cleared all pending comments."
                  );
                  if (ok) setConfirmClearPending(false);
                }}
                className="rounded-lg bg-[#B42318] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#912018]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearPending(false)}
                className="text-xs font-semibold text-[#4A6359]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearPending(true)}
              className="inline-flex min-h-10 items-center rounded-xl border border-[#FECDCA] bg-white px-3.5 text-xs font-bold text-[#B42318] transition hover:bg-[#FEF3F2]"
            >
              Clear all pending ({pendingCount})
            </button>
          )
        ) : null}
      </div>

      {/* Comments List */}
      <div className="mt-4 space-y-3">
        {filteredComments.length === 0 ? (
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-8 text-center text-sm text-[#4A6359]">
            No comments in this view.
          </div>
        ) : (
          filteredComments.map((c) => {
            const isEditing = editingId === c.id;
            const isBusy = busyId === c.id;
            const isPending = c.status === "pending";

            return (
              <div
                key={c.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs ${
                  isPending ? "border-[#F5D08A]" : "border-[#D5E1DA]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                      {c.name}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        isPending
                          ? "bg-[#FEF3C7] text-[#9A5B00]"
                          : "bg-[#E8F5EE] text-[#267653]"
                      }`}
                    >
                      {isPending ? "Pending" : "Approved"}
                    </span>
                    <span className="font-mono text-[11px] text-[#6B8278]">{c.id}</span>
                  </div>
                  <span className="text-xs text-[#4A6359]">
                    {formatTimestamp(c.createdAt)}
                    {c.updatedAt ? ` · updated ${formatTimestamp(c.updatedAt)}` : ""}
                  </span>
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-3">
                    <input
                      type="text"
                      maxLength={32}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="min-h-10 w-full rounded-xl border border-[#D5E1DA] bg-[#F3F6F4]/50 px-3.5 text-sm text-[#172D24] focus:border-[#267653] focus:bg-white"
                    />
                    <textarea
                      rows={3}
                      maxLength={400}
                      value={editMessage}
                      onChange={(e) => setEditMessage(e.target.value)}
                      className="w-full rounded-xl border border-[#D5E1DA] bg-[#F3F6F4]/50 p-3.5 text-sm text-[#172D24] focus:border-[#267653] focus:bg-white"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          const ok = await runAdminPatch(
                            {
                              action: "edit",
                              id: c.id,
                              name: editName.trim(),
                              message: editMessage.trim(),
                            },
                            c.id,
                            "Comment updated."
                          );
                          if (ok) setEditingId(null);
                        }}
                        className="inline-flex min-h-9 items-center rounded-lg bg-[#172D24] px-3.5 text-xs font-bold text-white hover:bg-[#267653] disabled:opacity-60"
                      >
                        {isBusy ? "Saving…" : "Save changes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex min-h-9 items-center rounded-lg border border-[#D5E1DA] px-3.5 text-xs font-semibold text-[#4A6359]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed text-[#172D24]">
                      {c.message}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5EDE8] pt-3">
                      {isPending ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void runAdminPatch(
                              { action: "approve", id: c.id },
                              c.id,
                              "Comment approved and published."
                            )
                          }
                          className="inline-flex min-h-9 items-center rounded-lg bg-[#267653] px-3.5 text-xs font-bold text-white transition hover:bg-[#1E5F43] disabled:opacity-60"
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void runAdminPatch(
                              { action: "hide", id: c.id },
                              c.id,
                              "Comment moved back to pending."
                            )
                          }
                          className="inline-flex min-h-9 items-center rounded-lg border border-[#F5D08A] bg-[#FEF8EB] px-3.5 text-xs font-bold text-[#9A5B00] transition hover:bg-[#FEF3C7] disabled:opacity-60"
                        >
                          Hide (Move to pending)
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingId(c.id);
                          setEditName(c.name);
                          setEditMessage(c.message);
                          setConfirmDeleteId(null);
                        }}
                        className="inline-flex min-h-9 items-center rounded-lg border border-[#D5E1DA] bg-white px-3.5 text-xs font-semibold text-[#172D24] transition hover:bg-[#F3F6F4]"
                      >
                        Edit
                      </button>

                      {confirmDeleteId === c.id ? (
                        <span className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              const ok = await runAdminDelete(
                                { id: c.id },
                                c.id,
                                "Comment permanently deleted."
                              );
                              if (ok) setConfirmDeleteId(null);
                            }}
                            className="inline-flex min-h-9 items-center rounded-lg bg-[#B42318] px-3 text-xs font-bold text-white hover:bg-[#912018]"
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs font-semibold text-[#4A6359]"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(c.id)}
                          className="inline-flex min-h-9 items-center rounded-lg border border-[#FECDCA] bg-white px-3.5 text-xs font-semibold text-[#B42318] transition hover:bg-[#FEF3F2]"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
