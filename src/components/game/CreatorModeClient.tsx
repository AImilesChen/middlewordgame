"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DICTIONARY_VERSION,
  DIFFICULTY_CONFIGS,
  type Difficulty,
  type GameState,
  type Puzzle,
} from "@/lib/types";
import { loadGameAssets, resolveDailyPuzzle, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { generatePuzzle, getUtcDateString } from "@/lib/puzzle-generator";
import {
  createInitialGameState,
  getElapsedMs,
  getRemainingGuesses,
  isGameFinished,
  submitGuess,
} from "@/lib/game-engine";
import { buildShareText, formatDuration } from "@/lib/share";
import {
  BrandLogoMark,
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconClose,
  IconMaximize,
  IconRefresh,
} from "./Icons";

type CreatorPreset = "daily" | Difficulty;

export function CreatorModeClient() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [preset, setPreset] = useState<CreatorPreset>("classic");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const startPreset = useCallback((loaded: LoadedGameAssets, nextPreset: CreatorPreset) => {
    const nextPuzzle: Puzzle =
      nextPreset === "daily"
        ? resolveDailyPuzzle(loaded, getUtcDateString(new Date()))
        : generatePuzzle({
            dict: loaded.dict,
            answers: loaded.answers,
            difficulty: nextPreset,
            mode: "unlimited",
            seed: `creator:${DICTIONARY_VERSION}:${nextPreset}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
            id: `creator-${nextPreset}-${Date.now()}`,
          });

    setPreset(nextPreset);
    setPuzzle(nextPuzzle);
    setGameState(createInitialGameState(nextPuzzle));
    setInputValue("");
    setErrorMessage(null);
    setRevealAnswer(false);
  }, []);

  useEffect(() => {
    setFullscreenSupported(typeof document !== "undefined" && Boolean(document.fullscreenEnabled));
    let active = true;
    loadGameAssets().then((loaded) => {
      if (!active) return;
      setAssets(loaded);
      startPreset(loaded, "classic");
    });
    return () => {
      active = false;
    };
  }, [startPreset]);

  const handleToggleFullscreen = async () => {
    if (!stageRef.current || !document.fullscreenEnabled) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!assets || !puzzle || !gameState || isGameFinished(gameState)) return;
    const result = submitGuess(gameState, puzzle, inputValue, assets.dict, Date.now());
    if (!result.validation.valid) {
      setErrorMessage(result.validation.errorMessage ?? "Invalid guess");
      return;
    }
    setGameState(result.state);
    setInputValue("");
    setErrorMessage(null);
    if (!isGameFinished(result.state)) {
      inputRef.current?.focus();
    }
  };

  if (!assets || !puzzle || !gameState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F1714] p-4 text-sm text-white/80">
        Loading Creator Studio…
      </div>
    );
  }

  const finished = isGameFinished(gameState);
  const remainingGuesses = getRemainingGuesses(gameState, puzzle);
  const remainingCandidates = finished
    ? 0
    : assets.dict.countBetween(gameState.lower, gameState.upper);
  const trail = gameState.guesses
    .map((g) => (g.direction === "exact" ? "🟩" : g.direction === "later" ? "🟦" : "🟨"))
    .join("");
  const recentGuesses = [...gameState.guesses].reverse().slice(0, 4);

  return (
    <div
      ref={stageRef}
      className="flex min-h-screen flex-col items-center justify-center bg-[#0F1714] px-3 py-4 text-white"
    >
      {/* Top Creator Control Strip */}
      <div className="mb-3 flex w-full max-w-[430px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1">
          {(["daily", "easy", "classic", "hard"] as CreatorPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => startPreset(assets, p)}
              className={`min-h-9 rounded-lg px-2.5 text-xs font-bold capitalize transition ${
                preset === p ? "bg-[#267653] text-white" : "text-white/75 hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {fullscreenSupported ? (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Toggle fullscreen"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <IconMaximize className="h-4 w-4" />
            </button>
          ) : null}
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
          >
            <IconClose className="h-4 w-4" />
            <span>Exit</span>
          </Link>
        </div>
      </div>

      {/* 9:16 Vertical Recording Frame */}
      <div className="flex w-full max-w-[430px] flex-col justify-between rounded-3xl border border-white/15 bg-[#172D24] p-5 shadow-2xl sm:min-h-[720px]">
        {/* Header Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BrandLogoMark className="h-7 w-7" />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight">
              MiddleWordGame.win
            </span>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tabular-nums">
            {remainingGuesses}/{puzzle.maxGuesses} left
          </span>
        </div>

        {/* Enlarged Boundaries */}
        <div className="my-5 space-y-3">
          <div className="rounded-2xl bg-white px-4 py-4 text-center text-[#172D24]">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#1D5694]">
              Earlier (A →)
            </div>
            <div className="mt-1 break-words font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight">
              {gameState.lower}
            </div>
          </div>

          <div
            className={`rounded-2xl border-2 px-4 py-5 text-center ${
              gameState.status === "won"
                ? "border-[#4CC28C] bg-[#267653]"
                : gameState.status === "lost"
                  ? "border-[#FCA5A5] bg-[#7A271A]"
                  : "border-dashed border-[#E5A447] bg-[#0F1714]/60"
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-white/85">
              {finished
                ? gameState.status === "won"
                  ? `Solved in ${gameState.guesses.length}/${puzzle.maxGuesses}`
                  : "Round Complete"
                : `${remainingCandidates.toLocaleString()} words between`}
            </div>
            <div className="mt-1.5 break-words font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-white">
              {finished ? (revealAnswer ? puzzle.target : "SPOILER HIDDEN") : "? ? ?"}
            </div>
          </div>

          <div className="rounded-2xl bg-white px-4 py-4 text-center text-[#172D24]">
            <div className="break-words font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight">
              {gameState.upper}
            </div>
            <div className="mt-1 text-[11px] font-bold uppercase tracking-widest text-[#7A4B08]">
              Later (→ Z)
            </div>
          </div>
        </div>

        {/* Input or Spoiler-Free End Card */}
        {!finished ? (
          <form onSubmit={handleSubmit} className="space-y-2" noValidate>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Type guess…"
                className="min-h-13 flex-1 rounded-2xl border border-white/20 bg-white px-4 text-lg font-bold text-[#172D24]"
              />
              <button
                type="submit"
                className="min-h-13 rounded-2xl bg-[#E5A447] px-5 text-base font-bold text-[#172D24] hover:brightness-105"
              >
                Go
              </button>
            </div>
            {errorMessage ? (
              <p role="alert" className="rounded-xl bg-[#FEF3F2] px-3 py-2 text-xs font-bold text-[#B42318]">
                {errorMessage}
              </p>
            ) : null}
          </form>
        ) : (
          <div className="rounded-2xl bg-white/10 p-4 text-center">
            <div className="text-2xl tracking-widest">{trail || "⬜"}</div>
            <p className="mt-2 text-xs font-semibold text-white/85">
              {preset === "daily"
                ? `Daily #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`
                : DIFFICULTY_CONFIGS[puzzle.difficulty].label}{" "}
              · {formatDuration(getElapsedMs(gameState, gameState.finishedAt))}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setRevealAnswer((prev) => !prev)}
                className="min-h-11 flex-1 rounded-xl bg-white/15 px-3 text-xs font-bold text-white hover:bg-white/25"
              >
                {revealAnswer ? "Hide Answer" : "Reveal Answer"}
              </button>
              <button
                type="button"
                onClick={() => startPreset(assets, preset === "daily" ? "classic" : preset)}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#267653] px-3 text-xs font-bold text-white"
              >
                <IconRefresh className="h-3.5 w-3.5" />
                <span>Next Word</span>
              </button>
            </div>
            <span className="sr-only">{buildShareText(gameState, puzzle)}</span>
          </div>
        )}

        {/* Latest Guesses Feed */}
        {recentGuesses.length > 0 ? (
          <ol className="mt-4 space-y-1.5">
            {recentGuesses.map((g, idx) => (
              <li
                key={`${g.word}-${idx}`}
                className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2 text-sm font-bold"
              >
                <span>{g.word}</span>
                {g.direction === "exact" ? (
                  <span className="inline-flex items-center gap-1 text-[#4CC28C]">
                    <IconCheck className="h-4 w-4" /> Exact
                  </span>
                ) : g.direction === "later" ? (
                  <span className="inline-flex items-center gap-1 text-[#7CC0FF]">
                    <IconArrowDown className="h-4 w-4" /> {g.distance} away
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#F6C978]">
                    <IconArrowUp className="h-4 w-4" /> {g.distance} away
                  </span>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-center text-xs text-white/60">
            Can you find the middle word in {puzzle.maxGuesses} guesses?
          </p>
        )}
      </div>
    </div>
  );
}
