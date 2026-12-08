"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadGameAssets, resolveDailyPuzzle, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { getMsUntilNextUtcMidnight, getUtcDateString } from "@/lib/puzzle-generator";
import { formatCountdown } from "@/lib/share";
import { IconAlert, IconBulb, IconChevronDown, IconClock } from "./Icons";

function countVowels(word: string): number {
  return (word.toLowerCase().match(/[aeiou]/g) ?? []).length;
}

export function DailyHintsClient() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [countdownMs, setCountdownMs] = useState<number>(() => getMsUntilNextUtcMidnight(new Date()));

  const todayUtc = useMemo(() => getUtcDateString(new Date()), []);

  useEffect(() => {
    let active = true;
    loadGameAssets()
      .then((loaded) => {
        if (active) setAssets(loaded);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load daily hints.");
      });
    return () => {
      active = false;
    };
  }, []);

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
        <div className="flex min-h-[420px] items-center justify-center rounded-2xl bg-[#F3F6F4] p-6 text-sm text-[#4A6359]">
          Loading today&apos;s progressive hints…
        </div>
      </div>
    );
  }

  const puzzle = resolveDailyPuzzle(assets, todayUtc);
  const candidateCount = assets.dict.countBetween(puzzle.lower, puzzle.upper);
  const target = puzzle.target;
  const vowelCount = countVowels(target);
  const maskedPattern =
    target.length <= 2
      ? `${target[0].toUpperCase()} _`
      : `${target[0].toUpperCase()} ${"_ ".repeat(target.length - 2)}${target[target.length - 1].toUpperCase()}`;

  const hints = [
    {
      step: 1,
      level: "Gentle",
      title: "Hint 1: Starting Alphabetical Range",
      summary: "Reveal today's opening boundary pair and candidate pool size.",
      content: `Today's hidden word sits strictly between "${puzzle.lower.toUpperCase()}" and "${puzzle.upper.toUpperCase()}" (${candidateCount.toLocaleString()} dictionary words between them).`,
    },
    {
      step: 2,
      level: "Light",
      title: "Hint 2: Word Length & Vowel Count",
      summary: "Reveal the exact letter count and how many vowels appear.",
      content: `Today's hidden word is ${target.length} letters long and contains ${vowelCount} ${vowelCount === 1 ? "vowel" : "vowels"} (A, E, I, O, U).`,
    },
    {
      step: 3,
      level: "Medium",
      title: "Hint 3: First Letter",
      summary: "Reveal the opening letter of today's Middle Word.",
      content: `Today's hidden word starts with the letter "${target[0].toUpperCase()}".`,
    },
    {
      step: 4,
      level: "Strong",
      title: "Hint 4: Letter Pattern (First & Last)",
      summary: "See the outer letter frame without revealing interior letters.",
      content: `Letter pattern: ${maskedPattern} (${target.length} letters).`,
    },
    {
      step: 5,
      level: "Strongest",
      title: "Hint 5: Opening Two Letters & Ending Letter",
      summary: "Most specific clue before checking the full answer.",
      content: `It begins with "${target.slice(0, 2).toUpperCase()}..." and ends with "${target[target.length - 1].toUpperCase()}".`,
    },
  ];

  const revealedCount = hints.filter((h) => Boolean(revealed[h.step])).length;

  const handleRevealNext = () => {
    const nextUnrevealed = hints.find((h) => !revealed[h.step]);
    if (nextUnrevealed) {
      setRevealed((prev) => ({ ...prev, [nextUnrevealed.step]: true }));
    }
  };

  const handleHideAll = () => {
    setRevealed({});
  };

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      {/* Outer Editorial Stage Frame (aligned with homepage 1040px grid) */}
      <div className="rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        {/* Stage Header Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#267653]">
            <span aria-hidden="true">✦</span>
            <span>
              Daily #{String(puzzle.puzzleNumber ?? 1).padStart(3, "0")} · {puzzle.date} UTC
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#4A6359]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <IconClock className="h-3.5 w-3.5" />
              Next reset: {formatCountdown(countdownMs)}
            </span>
            <span>Dict {puzzle.dictionaryVersion}</span>
          </div>
        </div>

        {/* Inner Calm Hints Canvas */}
        <section
          aria-label="Progressive daily hints"
          className="rounded-2xl bg-[#F3F6F4] px-4 py-6 sm:px-10 sm:py-8"
        >
          {/* Top Control Row */}
          <div className="mx-auto flex w-full max-w-[700px] flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A6359]">
                Clue Progress: <span className="text-[#172D24] tabular-nums">{revealedCount}/5</span>{" "}
                revealed
              </p>
              <div className="mt-1.5 h-1.5 w-44 overflow-hidden rounded-full bg-[#D5E1DA]">
                <div
                  className="h-full rounded-full bg-[#267653] transition-all duration-300"
                  style={{ width: `${(revealedCount / hints.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {revealedCount < hints.length ? (
                <button
                  type="button"
                  onClick={handleRevealNext}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#267653] px-4 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
                >
                  <IconBulb className="h-3.5 w-3.5" />
                  <span>Reveal Hint #{revealedCount + 1}</span>
                </button>
              ) : null}
              {revealedCount > 0 ? (
                <button
                  type="button"
                  onClick={handleHideAll}
                  className="inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#4A6359] transition hover:text-[#172D24]"
                >
                  Hide All
                </button>
              ) : null}
            </div>
          </div>

          {/* 5 Progressive Spoiler-Safe Clue Cards */}
          <div className="mx-auto mt-5 w-full max-w-[700px] space-y-2.5">
            {hints.map((h) => {
              const isOpen = Boolean(revealed[h.step]);
              return (
                <div
                  key={h.step}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                    isOpen ? "border-[#E5A447]" : "border-[#D5E1DA]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setRevealed((prev) => ({ ...prev, [h.step]: !prev[h.step] }))
                    }
                    aria-expanded={isOpen}
                    className="flex min-h-[60px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[#F3F6F4]/60"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          isOpen
                            ? "bg-[#FEF5E7] text-[#7A4B08]"
                            : "bg-[#F3F6F4] text-[#4A6359]"
                        }`}
                      >
                        {h.step}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                            {h.title}
                          </span>
                          <span className="rounded-md bg-[#F3F6F4] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4A6359]">
                            {h.level}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#4A6359]">{h.summary}</div>
                      </div>
                    </div>
                    <IconChevronDown
                      className={`h-4 w-4 shrink-0 text-[#4A6359] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen ? (
                    <div className="border-t border-[#FDEBC8] bg-[#FEF5E7] px-5 py-3.5 text-sm font-bold text-[#7A4B08] sm:text-base">
                      {h.content}
                    </div>
                  ) : null}
                </div>
              );
            })}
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
              href="/solver"
              className="inline-flex min-h-9 items-center rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
            >
              Open Word Solver
            </Link>
            <Link
              href="/answers"
              className="inline-flex min-h-9 items-center rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#4A6359] transition hover:border-[#267653] hover:text-[#172D24]"
            >
              View Full Answer
            </Link>
          </div>
          <span className="text-xs text-[#4A6359]">
            Synced with MiddleWordGame.win · Spoiler-safe
          </span>
        </div>
      </div>
    </div>
  );
}
