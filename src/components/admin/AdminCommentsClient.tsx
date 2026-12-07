"use client";

import { useCallback, useEffect, useState } from "react";
import { IconAlert, IconCheck } from "@/components/game/Icons";
import type { ModerationSettings, PublicComment } from "@/lib/community/moderation";

type FilterTab = "pending" | "approved" | "all";
type LoginStep = "email" | "code";

function formatTimestamp(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return iso;
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

export function AdminCommentsClient() {
  // Auth state
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [fallbackKey, setFallbackKey] = useState("");
  const [showKeyLogin, setShowKeyLogin] = useState(false);

  // Email OTP state
  const [loginStep, setLoginStep] = useState<LoginStep>("email");
  const [emailInput, setEmailInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  // Dashboard state
  const [loading, setLoading] = useState(false);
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

  const buildAuthHeaders = useCallback(
    (includeJson = false, overrideKey?: string): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) headers["Content-Type"] = "application/json";
      const k = overrideKey ?? fallbackKey;
      if (k) headers["x-admin-key"] = k;
      return headers;
    },
    [fallbackKey]
  );

  const loadData = useCallback(
    async (opts?: { silent?: boolean; overrideKey?: string }) => {
      if (!opts?.silent) setLoading(true);
      setActionError(null);
      try {
        const res = await fetch("/api/admin/comments", {
          cache: "no-store",
          credentials: "same-origin",
          headers: buildAuthHeaders(false, opts?.overrideKey),
        });
        if (res.status === 401) {
          setAuthenticated(false);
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
        setAuthenticated(true);
        return true;
      } catch {
        setActionError("Network error while contacting moderation API.");
        return false;
      } finally {
        if (!opts?.silent) setLoading(false);
      }
    },
    [buildAuthHeaders]
  );

  // Auto-check existing 14-day HttpOnly session cookie on load
  useEffect(() => {
    let active = true;
    loadData({ silent: true }).finally(() => {
      if (active) setCheckingSession(false);
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleRequestCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthInfo(null);

    const email = emailInput.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      setAuthError("Please enter your admin email address.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setAuthError(data.error ?? "Could not send login code.");
        return;
      }
      setLoginStep("code");
      setCodeInput("");
      setAuthInfo(
        data.message ?? `A 6-digit login code was sent to ${email}. Check your inbox (or spam folder).`
      );
    } catch {
      setAuthError("Network error while sending login code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);

    const cleanCode = codeInput.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(cleanCode)) {
      setAuthError("Please enter the 6-digit code from your email.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/auth/verify", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim().toLowerCase(),
          code: cleanCode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error ?? "Invalid or expired code.");
        return;
      }

      setCodeInput("");
      setAuthInfo(null);
      await loadData();
    } catch {
      setAuthError("Network error while verifying code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleBackupKeyLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setAuthError("Please enter the backup admin key.");
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    const ok = await loadData({ overrideKey: trimmed });
    setAuthBusy(false);
    if (ok) {
      setFallbackKey(trimmed);
      setKeyInput("");
    } else {
      setAuthError("Invalid backup admin key.");
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // ignore
    }
    setAuthenticated(false);
    setFallbackKey("");
    setComments([]);
    setLoginStep("email");
    setCodeInput("");
    setAuthError(null);
    setAuthInfo(null);
    setEditingId(null);
    setConfirmDeleteId(null);
    setConfirmClearPending(false);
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
        credentials: "same-origin",
        headers: buildAuthHeaders(true),
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return false;
      }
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
        credentials: "same-origin",
        headers: buildAuthHeaders(true),
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return false;
      }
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

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-md py-16 text-center text-sm text-[#4A6359]">
        Checking admin session…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 shadow-xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#267653]">
            Private Moderation Console
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#4A6359]">
            {showKeyLogin
              ? "Sign in with your backup admin key."
              : "Enter your admin email to receive a one-time 6-digit login code. Sessions stay signed in for 14 days."}
          </p>

          {showKeyLogin ? (
            <form onSubmit={handleBackupKeyLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-key-input" className="block text-sm font-bold text-[#172D24]">
                  Backup Admin Key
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
                disabled={authBusy}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#172D24] px-5 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
              >
                {authBusy ? "Verifying…" : "Sign in with Key"}
              </button>
            </form>
          ) : loginStep === "email" ? (
            <form onSubmit={handleRequestCode} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email-input"
                  className="block text-sm font-bold text-[#172D24]"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email-input"
                  type="email"
                  autoComplete="email"
                  required
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Enter your admin email…"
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
                disabled={authBusy}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#172D24] px-5 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
              >
                {authBusy ? "Sending code…" : "Send 6-digit login code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="mt-6 space-y-4">
              {authInfo ? (
                <p
                  role="status"
                  className="flex items-center gap-2 rounded-xl bg-[#E8F5EE] px-3.5 py-2.5 text-sm font-semibold text-[#267653]"
                >
                  <IconCheck className="h-4 w-4 shrink-0" />
                  <span>{authInfo}</span>
                </p>
              ) : null}

              <div>
                <label
                  htmlFor="admin-code-input"
                  className="block text-sm font-bold text-[#172D24]"
                >
                  6-Digit Login Code
                </label>
                <input
                  id="admin-code-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={8}
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.replace(/[^\d\s]/g, ""));
                    if (authError) setAuthError(null);
                  }}
                  placeholder="123456"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#D5E1DA] bg-[#F3F6F4]/50 px-4 text-center font-mono text-xl font-bold tracking-[0.3em] text-[#172D24] focus:border-[#267653] focus:bg-white"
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
                disabled={authBusy}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#172D24] px-5 text-sm font-bold text-white transition hover:bg-[#267653] disabled:opacity-60"
              >
                {authBusy ? "Verifying…" : "Verify & Sign in"}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setLoginStep("email");
                    setAuthError(null);
                    setAuthInfo(null);
                  }}
                  className="font-semibold text-[#4A6359] hover:text-[#172D24]"
                >
                  ← Back / resend code
                </button>
                <span className="text-[#6B8278]">Expires in 10 min</span>
              </div>
            </form>
          )}

          <div className="mt-6 border-t border-[#E5EDE8] pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setShowKeyLogin((v) => !v);
                setAuthError(null);
                setAuthInfo(null);
              }}
              className="text-xs font-semibold text-[#4A6359] underline-offset-2 hover:text-[#172D24] hover:underline"
            >
              {showKeyLogin ? "Sign in with email login code instead" : "Use backup admin key"}
            </button>
          </div>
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
            onClick={() => void loadData()}
            className="inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-semibold text-[#172D24] transition hover:bg-[#F3F6F4] disabled:opacity-60"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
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
