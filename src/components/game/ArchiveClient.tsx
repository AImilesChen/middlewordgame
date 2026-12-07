"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DAILY_EPOCH_UTC } from "@/lib/types";
import { loadGameAssets, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { getDailyPuzzleNumber, getUtcDateString } from "@/lib/puzzle-generator";
import {
  getBrowserStorage,
  readDateCompletionStatus,
  type ArchiveStatusSummary,
} from "@/lib/storage";
import { MiddleWordBoard } from "./MiddleWordBoard";
import { IconAlert, IconCalendar, IconCheck } from "./Icons";

function listPublishedDatesUtc(epochUtc: string, todayUtc: string): string[] {
  const startMs = Date.parse(`${epochUtc}T00:00:00Z`);
  const endMs = Date.parse(`${todayUtc}T00:00:00Z`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return [];

  const dates: string[] = [];
  for (let ms = endMs; ms >= startMs; ms -= 86_400_000) {
    dates.push(getUtcDateString(new Date(ms)));
    if (dates.length >= 365) break;
  }
  return dates;
}

function isValidIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function ArchiveClient() {
  const searchParams = useSearchParams();
  const queryDate = searchParams.get("date");

  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [invalidDateNotice, setInvalidDateNotice] = useState<string | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, ArchiveStatusSummary>>({});

  const todayUtc = useMemo(() => getUtcDateString(new Date()), []);
  const publishedDates = useMemo(
    () => listPublishedDatesUtc(assets?.dailyPuzzles.epochUtc ?? DAILY_EPOCH_UTC, todayUtc),
    [assets?.dailyPuzzles.epochUtc, todayUtc]
  );

  const refreshStatuses = useCallback((dates: string[]) => {
    const storage = getBrowserStorage();
    const next: Record<string, ArchiveStatusSummary> = {};
    for (const d of dates) {
      next[d] = readDateCompletionStatus(storage, d);
    }
    setStatusMap(next);
  }, []);

  useEffect(() => {
    let active = true;
    loadGameAssets()
      .then((loaded) => {
        if (!active) return;
        setAssets(loaded);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load archive puzzles.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    refreshStatuses(publishedDates);
  }, [publishedDates, refreshStatuses]);

  useEffect(() => {
    if (!queryDate) return;
    if (!isValidIsoDate(queryDate)) {
      setInvalidDateNotice(`"${queryDate}" is not a valid archive date. Choose a published date below.`);
      setSelectedDate(null);
      return;
    }
    if (queryDate > todayUtc) {
      setInvalidDateNotice(
        `Future puzzles (${queryDate} UTC) are locked until their release day at 00:00 UTC.`
      );
      setSelectedDate(null);
      return;
    }
    const epoch = assets?.dailyPuzzles.epochUtc ?? DAILY_EPOCH_UTC;
    if (queryDate < epoch) {
      setInvalidDateNotice(
        `Our Daily Archive begins on ${epoch} UTC. Please choose a date from ${epoch} onward.`
      );
      setSelectedDate(null);
      return;
    }
    setInvalidDateNotice(null);
    setSelectedDate(queryDate);
  }, [assets?.dailyPuzzles.epochUtc, queryDate, todayUtc]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[820px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
        Loading Middle Word Archive…
      </div>
    );
  }

  if (error || !assets) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-[820px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{error ?? "Unable to load archive."}</p>
      </div>
    );
  }

  const epoch = assets.dailyPuzzles.epochUtc ?? DAILY_EPOCH_UTC;
  const pastDates = publishedDates.filter((d) => d < todayUtc);

  return (
    <div className="mx-auto max-w-[920px]">
      {invalidDateNotice ? (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5A447] bg-[#FEF5E7] px-4 py-3 text-sm text-[#7A4B08]"
        >
          <span>{invalidDateNotice}</span>
          <button
            type="button"
            onClick={() => setInvalidDateNotice(null)}
            className="font-bold underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {selectedDate ? (
        <div className="mb-8">
          <div className="mx-auto mb-3 flex max-w-[580px] flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-sm font-semibold text-[#172D24] transition hover:border-[#267653]"
            >
              ← Back to All Archive Dates
            </button>
            <span className="text-xs font-medium text-[#4A6359]">
              Archive progress is saved separately and never changes your Daily streak.
            </span>
          </div>
          <MiddleWordBoard
            mode="archive"
            archiveDateUtc={selectedDate}
            onGameFinished={() => refreshStatuses(publishedDates)}
          />
        </div>
      ) : null}

      {/* Today's Daily Shortcut */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#267653] text-white">
            <IconCalendar className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#267653]">
              Today&apos;s Live Daily · #{String(getDailyPuzzleNumber(todayUtc, epoch)).padStart(3, "0")}
            </div>
            <div className="text-sm font-semibold text-[#172D24]">{todayUtc} UTC</div>
          </div>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
        >
          Play Today&apos;s Daily →
        </Link>
      </div>

      {/* Published Past Archive Grid */}
      {pastDates.length === 0 ? (
        <div className="rounded-2xl border border-[#D5E1DA] bg-white p-8 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
            No past puzzles yet
          </h2>
          <p className="mt-2 text-sm text-[#4A6359]">
            Today is our first published daily puzzle. Check back tomorrow at 00:00 UTC to replay
            earlier challenges here, or play Unlimited mode now.
          </p>
          <Link
            href="/unlimited"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#267653] px-5 text-sm font-bold text-white"
          >
            Play Unlimited Mode
          </Link>
        </div>
      ) : (
        <section aria-label="Past daily puzzles">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Past Daily Puzzles ({pastDates.length})
            </h2>
            <span className="text-xs text-[#4A6359]">
              Dictionary {assets.dict.version} · Future dates stay locked until 00:00 UTC
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pastDates.map((dateUtc) => {
              const num = getDailyPuzzleNumber(dateUtc, epoch);
              const summary = statusMap[dateUtc] ?? { status: "unplayed", guesses: 0 };
              const isSelected = selectedDate === dateUtc;

              return (
                <button
                  key={dateUtc}
                  type="button"
                  onClick={() => {
                    setInvalidDateNotice(null);
                    setSelectedDate(dateUtc);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[#267653] bg-[#E8F5EE]"
                      : "border-[#D5E1DA] bg-white hover:border-[#267653] hover:bg-[#F3F6F4]"
                  }`}
                >
                  <div>
                    <div className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                      Daily #{String(num).padStart(3, "0")}
                    </div>
                    <div className="mt-0.5 text-xs text-[#4A6359]">{dateUtc} UTC</div>
                  </div>

                  {summary.status === "won" ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#E8F5EE] px-2.5 py-1 text-xs font-bold text-[#267653]">
                      <IconCheck className="h-3.5 w-3.5" />
                      <span>Won ({summary.guesses}/10)</span>
                    </span>
                  ) : summary.status === "lost" ? (
                    <span className="rounded-lg bg-[#FEF3F2] px-2.5 py-1 text-xs font-bold text-[#B42318]">
                      Missed
                    </span>
                  ) : summary.status === "playing" ? (
                    <span className="rounded-lg bg-[#FEF5E7] px-2.5 py-1 text-xs font-bold text-[#7A4B08]">
                      In Progress ({summary.guesses})
                    </span>
                  ) : (
                    <span className="rounded-lg bg-[#F3F6F4] px-2.5 py-1 text-xs font-semibold text-[#4A6359]">
                      Play
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
