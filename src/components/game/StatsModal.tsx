"use client";

import { useEffect, useState } from "react";
import type { StatsBucketKey, TimedDurationSec } from "@/lib/types";
import { useStats } from "./StatsContext";
import { IconClose } from "./Icons";
import { formatDuration } from "@/lib/share";

const TAB_ITEMS: Array<{ key: StatsBucketKey; label: string }> = [
  { key: "daily", label: "Daily" },
  { key: "unlimited", label: "Unlimited" },
  { key: "archive", label: "Archive" },
  { key: "timed", label: "Timed" },
];

export function StatsModal() {
  const {
    stats,
    settings,
    isModalOpen,
    activeTab,
    openStatsModal,
    closeStatsModal,
    updateSettings,
    resetAllData,
  } = useStats();

  const [tab, setTab] = useState<StatsBucketKey>(activeTab);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setTab(activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (!isModalOpen) {
      setConfirmReset(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStatsModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, closeStatsModal]);

  if (!isModalOpen) return null;

  const bucket = stats[tab];
  const winRate =
    bucket.gamesPlayed > 0 ? Math.round((bucket.gamesWon / bucket.gamesPlayed) * 100) : 0;
  const avgGuesses =
    bucket.gamesWon > 0 ? (bucket.totalWinningGuesses / bucket.gamesWon).toFixed(1) : "—";

  const maxSlots = tab === "unlimited" ? 12 : 10;
  const distValues = Array.from({ length: maxSlots }, (_, idx) => {
    const key = String(idx + 1);
    return { key, count: bucket.guessDistribution[key] ?? 0 };
  });
  const maxBar = Math.max(1, ...distValues.map((d) => d.count));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172D24]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeStatsModal();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5EDE8] pb-4">
          <h2
            id="stats-modal-title"
            className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]"
          >
            Your Statistics
          </h2>
          <button
            type="button"
            onClick={closeStatsModal}
            aria-label="Close statistics"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#4A6359] transition hover:bg-[#F3F6F4] hover:text-[#172D24]"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {/* Mode filter tabs */}
        <div
          className="mt-4 grid grid-cols-4 gap-1.5 rounded-xl bg-[#F3F6F4] p-1"
          role="tablist"
          aria-label="Statistics mode filter"
        >
          {TAB_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => {
                setTab(item.key);
                openStatsModal(item.key);
              }}
              className={`min-h-10 rounded-lg text-xs font-semibold transition sm:text-sm ${
                tab === item.key
                  ? "bg-[#267653] text-white shadow-xs"
                  : "text-[#4A6359] hover:text-[#172D24]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* KPI Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#F3F6F4] p-3 text-center">
            <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              {bucket.gamesPlayed}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[#4A6359]">Played</div>
          </div>
          <div className="rounded-xl bg-[#F3F6F4] p-3 text-center">
            <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              {winRate}%
            </div>
            <div className="mt-0.5 text-xs font-medium text-[#4A6359]">Win Rate</div>
          </div>
          <div className="rounded-xl bg-[#F3F6F4] p-3 text-center">
            <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#267653]">
              {tab === "archive" ? "—" : bucket.currentStreak}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[#4A6359]">Current Streak</div>
          </div>
          <div className="rounded-xl bg-[#F3F6F4] p-3 text-center">
            <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              {tab === "archive" ? "—" : bucket.maxStreak}
            </div>
            <div className="mt-0.5 text-xs font-medium text-[#4A6359]">Max Streak</div>
          </div>
        </div>

        {/* Secondary metrics */}
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-[#E5EDE8] px-3 py-2.5">
            <div className="text-sm font-bold text-[#172D24]">{avgGuesses}</div>
            <div className="text-xs text-[#4A6359]">Avg Guesses</div>
          </div>
          <div className="rounded-xl border border-[#E5EDE8] px-3 py-2.5">
            <div className="text-sm font-bold text-[#172D24]">{bucket.perfectGuesses}</div>
            <div className="text-xs text-[#4A6359]">Perfect (1st)</div>
          </div>
          <div className="rounded-xl border border-[#E5EDE8] px-3 py-2.5">
            <div className="text-sm font-bold text-[#172D24]">{bucket.assistedWins}</div>
            <div className="text-xs text-[#4A6359]">Assisted Wins</div>
          </div>
        </div>

        {/* Best Times */}
        <div className="mt-4 rounded-xl border border-[#E5EDE8] p-3.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#4A6359]">
            Best Time (Wins)
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            {tab === "timed" ? (
              ([60, 120, 180] as TimedDurationSec[]).map((sec) => (
                <span
                  key={sec}
                  className="rounded-lg bg-[#F3F6F4] px-3 py-1 font-medium text-[#172D24]"
                >
                  {sec}s:{" "}
                  {bucket.bestTimeMsByDuration?.[sec]
                    ? formatDuration(bucket.bestTimeMsByDuration[sec]!)
                    : "—"}
                </span>
              ))
            ) : tab === "daily" || tab === "archive" ? (
              <span className="rounded-lg bg-[#F3F6F4] px-3 py-1 font-medium text-[#172D24]">
                Classic:{" "}
                {bucket.bestTimeMsByDifficulty.classic
                  ? formatDuration(bucket.bestTimeMsByDifficulty.classic)
                  : "—"}
              </span>
            ) : (
              (["easy", "classic", "hard"] as const).map((diff) => (
                <span
                  key={diff}
                  className="rounded-lg bg-[#F3F6F4] px-3 py-1 font-medium capitalize text-[#172D24]"
                >
                  {diff}:{" "}
                  {bucket.bestTimeMsByDifficulty[diff]
                    ? formatDuration(bucket.bestTimeMsByDifficulty[diff]!)
                    : "—"}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Guess Distribution */}
        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4A6359]">
            Guess Distribution
          </h3>
          <div className="mt-2.5 space-y-1.5">
            {distValues.map((row) => (
              <div key={row.key} className="flex items-center gap-2 text-xs">
                <span className="w-5 text-right font-semibold text-[#4A6359]">{row.key}</span>
                <div className="h-5 flex-1 overflow-hidden rounded-md bg-[#F3F6F4]">
                  <div
                    className={`flex h-full items-center justify-end rounded-md px-2 font-semibold transition-all ${
                      row.count > 0 ? "bg-[#267653] text-white" : "bg-transparent text-[#4A6359]"
                    }`}
                    style={{
                      width: row.count > 0 ? `${Math.max(12, Math.round((row.count / maxBar) * 100))}%` : "0%",
                    }}
                  >
                    {row.count > 0 ? row.count : null}
                  </div>
                </div>
                {row.count === 0 ? <span className="w-4 text-[#4A6359]">0</span> : null}
              </div>
            ))}
          </div>
        </div>

        {/* Preferences & Reset */}
        <div className="mt-6 space-y-3 border-t border-[#E5EDE8] pt-4">
          <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-[#172D24]">
            <span>Dark mode</span>
            <input
              type="checkbox"
              checked={settings.theme === "dark"}
              onChange={(e) => updateSettings({ theme: e.target.checked ? "dark" : "light" })}
              className="h-5 w-5 accent-[#267653]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-[#172D24]">
            <span>Celebration confetti on win</span>
            <input
              type="checkbox"
              checked={settings.confettiEnabled}
              onChange={(e) => updateSettings({ confettiEnabled: e.target.checked })}
              className="h-5 w-5 accent-[#267653]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-[#172D24]">
            <span>Reduce motion animations</span>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
              className="h-5 w-5 accent-[#267653]"
            />
          </label>

          <div className="pt-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-11 w-full rounded-xl border border-[#D5E1DA] px-4 text-sm font-semibold text-[#4A6359] transition hover:border-[#B42318] hover:text-[#B42318]"
              >
                Clear Local Data
              </button>
            ) : (
              <div className="rounded-xl border border-[#F5C2C0] bg-[#FEF3F2] p-3">
                <p className="text-sm font-medium text-[#7A271A]">
                  Reset all saved scores, streaks, and in-progress games on this device?
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetAllData();
                      setConfirmReset(false);
                    }}
                    className="min-h-11 flex-1 rounded-xl bg-[#B42318] px-3 text-sm font-semibold text-white hover:bg-[#912018]"
                  >
                    Yes, Clear Everything
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-11 flex-1 rounded-xl border border-[#D5E1DA] bg-white px-3 text-sm font-semibold text-[#172D24]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
