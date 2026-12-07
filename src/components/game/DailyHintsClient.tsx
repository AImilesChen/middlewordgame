"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadGameAssets, resolveDailyPuzzle, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { getUtcDateString } from "@/lib/puzzle-generator";
import { IconAlert, IconBulb, IconChevronDown } from "./Icons";

export function DailyHintsClient() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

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

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-[680px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{error}</p>
      </div>
    );
  }

  if (!assets) {
    return (
      <div className="mx-auto max-w-[680px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
        Loading today&apos;s progressive hints…
      </div>
    );
  }

  const puzzle = resolveDailyPuzzle(assets, todayUtc);
  const candidateCount = assets.dict.countBetween(puzzle.lower, puzzle.upper);
  const target = puzzle.target;

  const hints = [
    {
      step: 1,
      title: "Hint 1: Starting Alphabetical Range",
      summary: "See the starting boundary pair and candidate pool size.",
      content: `Today's hidden word sits strictly between "${puzzle.lower}" and "${puzzle.upper}" (${candidateCount.toLocaleString()} dictionary words between them).`,
    },
    {
      step: 2,
      title: "Hint 2: First Letter",
      summary: "Reveal the opening letter of today's word.",
      content: `Today's hidden word starts with the letter "${target[0].toUpperCase()}".`,
    },
    {
      step: 3,
      title: "Hint 3: Word Length",
      summary: "Reveal how many letters are in today's word.",
      content: `Today's hidden word is ${target.length} letters long.`,
    },
    {
      step: 4,
      title: "Hint 4: Opening Two Letters & Ending Letter",
      summary: "Strongest clue before viewing the full answer.",
      content: `It begins with "${target.slice(0, 2).toUpperCase()}..." and ends with "${target[target.length - 1].toUpperCase()}".`,
    },
  ];

  return (
    <div className="mx-auto max-w-[680px]">
      <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-lg bg-[#172D24] px-2.5 py-1 font-[family-name:var(--font-display)] text-xs font-bold tracking-wide text-white">
              DAILY #{String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}
            </span>
            <span className="ml-2 text-xs font-semibold text-[#4A6359]">
              {puzzle.date} UTC · Dictionary {puzzle.dictionaryVersion}
            </span>
          </div>
          <Link
            href="/"
            className="text-xs font-bold text-[#267653] underline underline-offset-4"
          >
            Back to Today&apos;s Board →
          </Link>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#4A6359]">
          These progressive clues match <strong>MiddleWordGame.win&apos;s</strong> original daily
          puzzle. Click one clue at a time so you don&apos;t spoil the rest.
        </p>

        <div className="mt-4 space-y-2.5">
          {hints.map((h) => {
            const isOpen = Boolean(revealed[h.step]);
            return (
              <div
                key={h.step}
                className="overflow-hidden rounded-xl border border-[#D5E1DA] bg-white"
              >
                <button
                  type="button"
                  onClick={() =>
                    setRevealed((prev) => ({ ...prev, [h.step]: !prev[h.step] }))
                  }
                  aria-expanded={isOpen}
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#F3F6F4]"
                >
                  <div className="flex items-center gap-2.5">
                    <IconBulb className="h-4 w-4 shrink-0 text-[#E5A447]" />
                    <div>
                      <div className="text-sm font-bold text-[#172D24]">{h.title}</div>
                      <div className="text-xs text-[#4A6359]">{h.summary}</div>
                    </div>
                  </div>
                  <IconChevronDown
                    className={`h-4 w-4 shrink-0 text-[#4A6359] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-[#E5EDE8] bg-[#FEF5E7] px-4 py-3 text-sm font-semibold text-[#7A4B08]">
                    {h.content}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D5E1DA] pt-4 text-sm">
          <Link
            href="/answers"
            className="font-semibold text-[#267653] underline underline-offset-4"
          >
            Still stuck? View Today&apos;s Spoiler-Protected Answer →
          </Link>
          <Link
            href="/solver"
            className="font-semibold text-[#1D5694] underline underline-offset-4"
          >
            Open Word Solver
          </Link>
        </div>
      </div>
    </div>
  );
}
