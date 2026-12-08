"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DAILY_EPOCH_UTC } from "@/lib/types";
import { loadGameAssets, resolveDailyPuzzle, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { getMsUntilNextUtcMidnight, getUtcDateString } from "@/lib/puzzle-generator";
import { formatCountdown } from "@/lib/share";
import {
  getBrowserStorage,
  readDateCompletionStatus,
  type ArchiveStatusSummary,
} from "@/lib/storage";
import { IconAlert, IconBulb, IconCheck, IconClock } from "./Icons";

function getRecentDatesUtc(epochUtc: string, todayUtc: string, limit: number = 14): string[] {
  const startMs = Date.parse(`${epochUtc}T00:00:00Z`);
  const endMs = Date.parse(`${todayUtc}T00:00:00Z`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return [];

  const dates: string[] = [];
  for (let ms = endMs - 86_400_000; ms >= startMs && dates.length < limit; ms -= 86_400_000) {
    dates.push(getUtcDateString(new Date(ms)));
  }
  return dates;
}

function countVowels(word: string): number {
  return (word.toLowerCase().match(/[aeiou]/g) ?? []).length;
}

function useDailyAssets() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadGameAssets()
      .then((loaded) => {
        if (active) setAssets(loaded);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load daily answers.");
      });
    return () => {
      active = false;
    };
  }, []);

  return { assets, error };
}

/**
 * Above-the-fold 1040px Editorial Stage for Today's Spoiler-Protected Answer.
 * Checks localStorage Daily play status before revealing:
 * - Already finished today (won/lost): reveals in 1 click.
 * - Unplayed or in-progress: shows a gentle 2-step confirmation nudging the player
 *   to play or try hints first, while still allowing direct reveal for search visitors.
 */
export function DailyAnswersClient() {
  const { assets, error } = useDailyAssets();
  const [revealStep, setRevealStep] = useState<"locked" | "confirm" | "revealed">("locked");
  const [todayStatus, setTodayStatus] = useState<ArchiveStatusSummary>({
    status: "unplayed",
    guesses: 0,
  });
  const [countdownMs, setCountdownMs] = useState<number>(() => getMsUntilNextUtcMidnight(new Date()));

  const todayUtc = useMemo(() => getUtcDateString(new Date()), []);

  useEffect(() => {
    const storage = getBrowserStorage();
    setTodayStatus(readDateCompletionStatus(storage, todayUtc));
  }, [todayUtc]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdownMs(getMsUntilNextUtcMidnight(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#F5C2C0] bg-[#FEF3F2] p-8 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{error}</p>
      </div>
    );
  }

  if (!assets) {
    return (
      <div className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl bg-[#F3F6F4] p-6 text-sm text-[#4A6359]">
          Loading MiddleWordGame.win daily answer…
        </div>
      </div>
    );
  }

  const todayPuzzle = resolveDailyPuzzle(assets, todayUtc);
  const todayCandidates = assets.dict.countBetween(todayPuzzle.lower, todayPuzzle.upper);
  const todayVowels = countVowels(todayPuzzle.target);
  const isFinishedToday = todayStatus.status === "won" || todayStatus.status === "lost";
  const isInProgressToday = todayStatus.status === "playing" && todayStatus.guesses > 0;

  const handlePrimaryRevealClick = () => {
    if (isFinishedToday) {
      setRevealStep("revealed");
    } else {
      setRevealStep("confirm");
    }
  };

  const statusBadgeText =
    revealStep === "revealed"
      ? "Revealed"
      : isFinishedToday
        ? todayStatus.status === "won"
          ? `Solved (${todayStatus.guesses}/10)`
          : "Finished Today"
        : isInProgressToday
          ? `In Progress (${todayStatus.guesses}/10)`
          : "Spoiler Safe";

  const statusBadgeClass =
    isFinishedToday && revealStep !== "revealed"
      ? "bg-[#E8F5EE] text-[#267653]"
      : "bg-[#FEF5E7] text-[#7A4B08]";

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      {/* Outer Editorial Stage Frame (1040px, matching /hints, /solver, and homepage) */}
      <div className="rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        {/* Stage Header Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#267653]">
            <span aria-hidden="true">✦</span>
            <span>
              Daily #{String(todayPuzzle.puzzleNumber ?? 1).padStart(3, "0")} · {todayPuzzle.date}{" "}
              UTC
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#4A6359]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <IconClock className="h-3.5 w-3.5" />
              Next reset: {formatCountdown(countdownMs)}
            </span>
            <span>Dict {todayPuzzle.dictionaryVersion}</span>
          </div>
        </div>

        {/* Inner Calm Answer Canvas */}
        <section
          aria-label="Today's spoiler-protected Middle Word answer"
          className="rounded-2xl bg-[#F3F6F4] px-4 py-6 sm:px-10 sm:py-9"
        >
          {/* Single clean focal card (no nested box-in-box clutter) */}
          <div className="mx-auto w-full max-w-[680px] overflow-hidden rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
            {/* Corridor Summary Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EDE8] px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-display)] text-base font-bold tracking-wide text-[#172D24] sm:text-lg">
                <span className="rounded-lg bg-[#EDF5FC] px-2.5 py-1 text-[#1D5694]">
                  {todayPuzzle.lower.toUpperCase()}
                </span>
                <span className="text-[#4A6359]" aria-hidden="true">
                  →
                </span>
                <span className="rounded-lg bg-[#FEF5E7] px-2.5 py-1 text-[#7A4B08]">
                  {todayPuzzle.upper.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#4A6359]">
                  {todayCandidates.toLocaleString()} words
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${statusBadgeClass}`}
                >
                  {statusBadgeText}
                </span>
              </div>
            </div>

            {/* Answer Focal Area */}
            {revealStep === "revealed" ? (
              <div className="bg-[#E8F5EE]/50 px-5 py-8 text-center sm:px-8 sm:py-10">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#267653] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  <IconCheck className="h-3.5 w-3.5" />
                  <span>Today&apos;s Middle Word</span>
                </div>
                <div className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[#172D24] sm:text-5xl">
                  {todayPuzzle.target}
                </div>
                <p className="mt-2 font-mono text-xs font-semibold text-[#4A6359]">
                  {todayPuzzle.target.length} letters · {todayVowels}{" "}
                  {todayVowels === 1 ? "vowel" : "vowels"} · Daily #
                  {String(todayPuzzle.puzzleNumber ?? 1).padStart(3, "0")}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRevealStep("locked")}
                    className="inline-flex min-h-11 items-center rounded-xl border border-[#D5E1DA] bg-white px-5 text-xs font-bold text-[#4A6359] transition hover:border-[#172D24] hover:text-[#172D24]"
                  >
                    Hide Answer
                  </button>
                  <Link
                    href="/solver"
                    className="inline-flex min-h-11 items-center rounded-xl bg-[#172D24] px-5 text-xs font-bold text-white transition hover:bg-[#267653]"
                  >
                    Trace Midpoint in Solver →
                  </Link>
                </div>
              </div>
            ) : revealStep === "confirm" ? (
              <div className="bg-[#FEF5E7]/55 px-5 py-8 text-center sm:px-8 sm:py-10">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7A4B08]">
                  Spoiler Check · Local Progress Detected
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                  {isInProgressToday
                    ? `You're on guess ${todayStatus.guesses}/10 of today's Daily`
                    : "You haven't tried today's Daily yet"}
                </h2>
                <p className="mx-auto mt-2 max-w-[480px] text-sm leading-relaxed text-[#4A6359]">
                  {isInProgressToday
                    ? "Want to finish your live board or grab one spoiler-free clue before revealing the full answer?"
                    : "Give today's puzzle a quick shot—or check a gentle hint first—before spoiling the hidden word."}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#267653] px-5 text-sm font-bold text-white shadow-xs transition hover:bg-[#1D5D41]"
                  >
                    {isInProgressToday ? "Resume Today's Board →" : "Play Today's Daily →"}
                  </Link>
                  <Link
                    href="/hints"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
                  >
                    <IconBulb className="h-4 w-4 text-[#7A4B08]" />
                    <span>Try Hints First</span>
                  </Link>
                </div>

                <div className="mt-4 flex items-center justify-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setRevealStep("revealed")}
                    className="font-bold text-[#7A4B08] underline underline-offset-4 transition hover:text-[#172D24]"
                  >
                    Reveal Answer Anyway
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevealStep("locked")}
                    className="font-semibold text-[#4A6359] hover:text-[#172D24]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-5 py-8 text-center sm:px-8 sm:py-10">
                <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[0.22em] text-[#B8C7BF] select-none sm:text-3xl">
                  • • • • • •
                </p>
                <p className="mx-auto mt-3 max-w-[460px] text-sm leading-relaxed text-[#4A6359]">
                  {isFinishedToday
                    ? `You already completed today's Daily (${todayStatus.status === "won" ? `solved in ${todayStatus.guesses}/10 guesses` : "round finished"}). Click below to view the solution.`
                    : isInProgressToday
                      ? `You have an active Daily board (${todayStatus.guesses}/10 guesses used). Today's answer stays locked until you confirm.`
                      : "Hidden by default so checking yesterday's puzzle never spoils your active Daily streak."}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handlePrimaryRevealClick}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#1D5D41]"
                  >
                    {isFinishedToday
                      ? "Show Today's Answer"
                      : "Reveal Today's Answer (Spoiler)"}
                  </button>
                  <Link
                    href="/hints"
                    className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653] hover:bg-white"
                  >
                    <IconBulb className="h-4 w-4 text-[#7A4B08]" />
                    <span>Try Hints First</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Utility Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-9 items-center rounded-xl bg-[#172D24] px-3.5 text-xs font-bold text-white transition hover:bg-[#267653]"
            >
              Back to Today&apos;s Board →
            </Link>
            <Link
              href="/hints"
              className="inline-flex min-h-9 items-center rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
            >
              5-Level Daily Hints
            </Link>
            <Link
              href="/archive"
              className="inline-flex min-h-9 items-center rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#4A6359] transition hover:border-[#267653] hover:text-[#172D24]"
            >
              Play Past Archive
            </Link>
          </div>
          <span className="text-xs text-[#4A6359]">
            Synced with MiddleWordGame.win · Future dates locked
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Right-column table for Band "01 / Past Answers —" in the 1040px magazine 2-column grid.
 * Reuses the memoized loadGameAssets() cache so no duplicate fetch occurs.
 */
export function PastDailyAnswersClient() {
  const { assets, error } = useDailyAssets();
  const [revealedPast, setRevealedPast] = useState<Record<string, boolean>>({});
  const todayUtc = useMemo(() => getUtcDateString(new Date()), []);

  if (error) {
    return (
      <div
        role="alert"
        className="mt-6 rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-5 text-sm text-[#7A271A]"
      >
        {error}
      </div>
    );
  }

  if (!assets) {
    return (
      <div className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-6 text-center text-sm text-[#4A6359]">
        Loading recent past daily answers…
      </div>
    );
  }

  const pastDates = getRecentDatesUtc(
    assets.dailyPuzzles.epochUtc ?? DAILY_EPOCH_UTC,
    todayUtc,
    14
  );

  if (pastDates.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-6 text-sm text-[#4A6359]">
        No past daily puzzles yet—check back tomorrow after 00:00 UTC!
      </div>
    );
  }

  const revealedPastCount = pastDates.filter((d) => Boolean(revealedPast[d])).length;

  const handleToggleAllPast = () => {
    if (revealedPastCount === pastDates.length) {
      setRevealedPast({});
    } else {
      const next: Record<string, boolean> = {};
      for (const d of pastDates) next[d] = true;
      setRevealedPast(next);
    }
  };

  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-[#4A6359]">
          Showing last {pastDates.length} published UTC dates
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/archive"
            className="text-xs font-semibold text-[#267653] underline underline-offset-4"
          >
            Play in Archive →
          </Link>
          <button
            type="button"
            onClick={handleToggleAllPast}
            className="inline-flex min-h-8 items-center rounded-lg border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
          >
            {revealedPastCount === pastDates.length ? "Hide All" : "Reveal All"}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
              <th className="px-4 py-3.5">Daily #</th>
              <th className="px-4 py-3.5">Date (UTC)</th>
              <th className="px-4 py-3.5">Starting Corridor</th>
              <th className="px-4 py-3.5 text-right">Answer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EDE8]">
            {pastDates.map((d) => {
              const p = resolveDailyPuzzle(assets, d);
              const isOpen = Boolean(revealedPast[d]);
              return (
                <tr key={d} className="transition hover:bg-[#F3F6F4]/60">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#172D24]">
                    #{String(p.puzzleNumber ?? 1).padStart(3, "0")}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold tabular-nums text-[#4A6359]">
                    {d}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#4A6359]">
                    <span className="font-semibold text-[#1D5694]">{p.lower}</span> →{" "}
                    <span className="font-semibold text-[#7A4B08]">{p.upper}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isOpen ? (
                      <div className="inline-flex items-center justify-end gap-2">
                        <span className="rounded-lg bg-[#E8F5EE] px-3 py-1 font-[family-name:var(--font-display)] text-sm font-bold text-[#267653]">
                          {p.target}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedPast((prev) => ({ ...prev, [d]: false }))
                          }
                          className="text-xs font-semibold text-[#4A6359] underline underline-offset-2 hover:text-[#172D24]"
                        >
                          Hide
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedPast((prev) => ({ ...prev, [d]: true }))
                        }
                        className="min-h-8 rounded-lg border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
                      >
                        Reveal
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
