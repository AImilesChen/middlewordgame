"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DAILY_EPOCH_UTC } from "@/lib/types";
import { loadGameAssets, resolveDailyPuzzle, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { getUtcDateString } from "@/lib/puzzle-generator";
import { IconAlert } from "./Icons";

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

export function DailyAnswersClient() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revealToday, setRevealToday] = useState(false);
  const [revealedPast, setRevealedPast] = useState<Record<string, boolean>>({});

  const todayUtc = useMemo(() => getUtcDateString(new Date()), []);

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

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-[720px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{error}</p>
      </div>
    );
  }

  if (!assets) {
    return (
      <div className="mx-auto max-w-[720px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
        Loading MiddleWordGame.win daily answers…
      </div>
    );
  }

  const todayPuzzle = resolveDailyPuzzle(assets, todayUtc);
  const pastDates = getRecentDatesUtc(
    assets.dailyPuzzles.epochUtc ?? DAILY_EPOCH_UTC,
    todayUtc,
    14
  );

  return (
    <div className="mx-auto max-w-[720px] space-y-6">
      {/* Today's Spoiler-Protected Answer */}
      <section className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-lg bg-[#172D24] px-2.5 py-1 font-[family-name:var(--font-display)] text-xs font-bold tracking-wide text-white">
              DAILY #{String(todayPuzzle.puzzleNumber ?? 1).padStart(3, "0")}
            </span>
            <span className="ml-2 text-xs font-semibold text-[#4A6359]">
              {todayPuzzle.date} UTC · Dictionary {todayPuzzle.dictionaryVersion}
            </span>
          </div>
          <span className="rounded-full bg-[#FEF5E7] px-2.5 py-0.5 text-[11px] font-bold text-[#7A4B08]">
            SPOILER PROTECTED
          </span>
        </div>

        <p className="mt-3 text-sm text-[#4A6359]">
          This answer is exclusively for <strong>MiddleWordGame.win&apos;s</strong> original daily
          puzzle. Want a gentle nudge first? Try our{" "}
          <Link href="/hints" className="font-semibold text-[#267653] underline">
            progressive Daily Hints
          </Link>
          .
        </p>

        <div className="mt-4 rounded-xl border border-[#D5E1DA] bg-white p-5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#4A6359]">
            Range: {todayPuzzle.lower} → {todayPuzzle.upper}
          </div>

          {revealToday ? (
            <div className="mt-3">
              <div className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#267653] sm:text-4xl">
                {todayPuzzle.target}
              </div>
              <p className="mt-1.5 text-xs text-[#4A6359]">
                {todayPuzzle.target.length} letters · MiddleWordGame.win Daily #
                {String(todayPuzzle.puzzleNumber ?? 1).padStart(3, "0")}
              </p>
              <button
                type="button"
                onClick={() => setRevealToday(false)}
                className="mt-4 inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] px-4 text-xs font-semibold text-[#4A6359] hover:text-[#172D24]"
              >
                Hide Answer
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <p className="text-sm font-medium text-[#4A6359]">
                Hidden by default to protect your Daily streak.
              </p>
              <button
                type="button"
                onClick={() => setRevealToday(true)}
                className="mt-3 inline-flex min-h-12 items-center rounded-xl bg-[#267653] px-5 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
              >
                Reveal Today&apos;s Answer (Spoiler)
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recent Past Answers */}
      {pastDates.length > 0 ? (
        <section className="rounded-2xl border border-[#D5E1DA] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
              Recent Past Daily Answers
            </h2>
            <Link
              href="/archive"
              className="text-xs font-semibold text-[#267653] underline underline-offset-4"
            >
              Play Past Puzzles in Archive →
            </Link>
          </div>
          <p className="mt-1 text-xs text-[#4A6359]">
            Future answers are never published early. Click any past date below to reveal its answer.
          </p>

          <div className="mt-4 divide-y divide-[#E5EDE8]">
            {pastDates.map((d) => {
              const p = resolveDailyPuzzle(assets, d);
              const isOpen = Boolean(revealedPast[d]);
              return (
                <div
                  key={d}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <span className="font-bold text-[#172D24]">
                      #{String(p.puzzleNumber ?? 1).padStart(3, "0")}
                    </span>
                    <span className="ml-2 text-xs text-[#4A6359]">{d} UTC</span>
                    <span className="ml-2 text-xs text-[#4A6359]">
                      ({p.lower} → {p.upper})
                    </span>
                  </div>

                  {isOpen ? (
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#E8F5EE] px-3 py-1 font-[family-name:var(--font-display)] font-bold text-[#267653]">
                        {p.target}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedPast((prev) => ({ ...prev, [d]: false }))
                        }
                        className="text-xs font-semibold text-[#4A6359] underline"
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
                      className="min-h-9 rounded-lg border border-[#D5E1DA] px-3 text-xs font-semibold text-[#172D24] transition hover:border-[#267653]"
                    >
                      Reveal Answer
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
