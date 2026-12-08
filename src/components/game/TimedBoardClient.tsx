"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DICTIONARY_VERSION,
  type GameState,
  type Puzzle,
  type TimedDurationSec,
} from "@/lib/types";
import { loadGameAssets, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { generatePuzzle, validatePuzzleIntegrity } from "@/lib/puzzle-generator";
import {
  applyHint,
  checkTimedExpiration,
  createInitialGameState,
  getElapsedMs,
  getNextHint,
  getRemainingGuesses,
  getRemainingTimeMs,
  isGameFinished,
  startTimedGame,
  submitGuess,
} from "@/lib/game-engine";
import {
  getBrowserStorage,
  isValidGameState,
  isValidPuzzle,
  safeReadJson,
  safeWriteJson,
  STORAGE_KEYS,
} from "@/lib/storage";
import { downloadShareCardPng, formatDuration } from "@/lib/share";
import { trackEvent } from "@/lib/analytics";
import { useStats } from "./StatsContext";
import { ConfettiBurst } from "./ConfettiBurst";
import { ShareModal } from "./ShareModal";
import {
  IconAlert,
  IconArrowDown,
  IconArrowRight,
  IconArrowUp,
  IconBulb,
  IconChart,
  IconCheck,
  IconClock,
  IconDownload,
  IconRefresh,
  IconShare,
} from "./Icons";

const DURATIONS: TimedDurationSec[] = [60, 120, 180];

export function TimedBoardClient() {
  const { stats, settings, openStatsModal, recordGameFinished } = useStats();

  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [duration, setDuration] = useState<TimedDurationSec>(120);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  const [inputValue, setInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [imageSaved, setImageSaved] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const submitLockRef = useRef(false);

  const persistTimed = useCallback((p: Puzzle, s: GameState) => {
    const storage = getBrowserStorage();
    if (!storage) return;
    safeWriteJson(storage, STORAGE_KEYS.timedPuzzle, p);
    safeWriteJson(storage, STORAGE_KEYS.timed, s);
  }, []);

  const prepareFreshRound = useCallback(
    (loaded: LoadedGameAssets, sec: TimedDurationSec) => {
      const nextPuzzle: Puzzle = {
        ...generatePuzzle({
          dict: loaded.dict,
          answers: loaded.answers,
          difficulty: "classic",
          mode: "timed",
          seed: `timed:${DICTIONARY_VERSION}:${sec}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
          id: `timed-${sec}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        }),
        timeLimitSeconds: sec,
      };
      const nextState = createInitialGameState(nextPuzzle);
      setDuration(sec);
      setPuzzle(nextPuzzle);
      setGameState(nextState);
      setInputValue("");
      setErrorMessage(null);
      setShareModalOpen(false);
      setImageSaved(false);
      setShowConfetti(false);
      persistTimed(nextPuzzle, nextState);
    },
    [persistTimed]
  );

  useEffect(() => {
    let active = true;
    loadGameAssets()
      .then((loaded) => {
        if (!active) return;
        setAssets(loaded);

        const storage = getBrowserStorage();
        const savedP = safeReadJson(storage, STORAGE_KEYS.timedPuzzle, isValidPuzzle);
        const savedS = safeReadJson(storage, STORAGE_KEYS.timed, isValidGameState);

        if (
          savedP.data &&
          savedS.data &&
          savedP.data.mode === "timed" &&
          savedP.data.id === savedS.data.puzzleId &&
          savedP.data.dictionaryVersion === loaded.dict.version &&
          validatePuzzleIntegrity(savedP.data, loaded.dict).ok
        ) {
          const checked = checkTimedExpiration(savedS.data, Date.now());
          const savedDur = savedP.data.timeLimitSeconds ?? 120;
          setDuration(savedDur);
          setPuzzle(savedP.data);
          setGameState(checked);
          if (checked !== savedS.data) {
            persistTimed(savedP.data, checked);
            recordGameFinished(checked, savedP.data);
          }
        } else {
          prepareFreshRound(loaded, 120);
        }
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : "Could not load dictionary.");
      });
    return () => {
      active = false;
    };
  }, [persistTimed, prepareFreshRound, recordGameFinished]);

  // Enforce absolute deadline even after tab backgrounding (G19)
  useEffect(() => {
    if (!puzzle || !gameState || gameState.status !== "playing") return;

    const checkTick = () => {
      const now = Date.now();
      setNowMs(now);
      const expired = checkTimedExpiration(gameState, now);
      if (expired !== gameState) {
        setGameState(expired);
        persistTimed(puzzle, expired);
        recordGameFinished(expired, puzzle);
        trackEvent("game_complete", {
          mode: "timed",
          difficulty: "classic",
          outcome: "lost",
          reason: "timeout",
          guesses: expired.guesses.length,
        });
      }
    };

    checkTick();
    const timer = window.setInterval(checkTick, 250);
    window.addEventListener("visibilitychange", checkTick);
    window.addEventListener("focus", checkTick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("visibilitychange", checkTick);
      window.removeEventListener("focus", checkTick);
    };
  }, [gameState, persistTimed, puzzle, recordGameFinished]);

  const handleStartClock = () => {
    if (!puzzle || !gameState || gameState.status !== "ready") return;
    const now = Date.now();
    const started = startTimedGame(gameState, duration, now);
    setNowMs(now);
    setGameState(started);
    persistTimed(puzzle, started);
    trackEvent("game_start", { mode: "timed", difficulty: "classic", duration });
    window.setTimeout(() => inputRef.current?.focus(), 30);
  };

  const handleSelectDuration = (sec: TimedDurationSec) => {
    if (!assets) return;
    if (gameState?.status === "playing") return;
    prepareFreshRound(assets, sec);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    if (!assets || !puzzle || !gameState || gameState.status !== "playing") return;

    submitLockRef.current = true;
    try {
      const now = Date.now();
      const result = submitGuess(gameState, puzzle, inputValue, assets.dict, now);

      if (result.state !== gameState && result.state.lostReason === "timeout") {
        setGameState(result.state);
        persistTimed(puzzle, result.state);
        recordGameFinished(result.state, puzzle);
        setErrorMessage(result.validation.errorMessage ?? "Time is up!");
        return;
      }

      if (!result.validation.valid) {
        setErrorMessage(result.validation.errorMessage ?? "Invalid guess");
        inputRef.current?.focus();
        return;
      }

      setGameState(result.state);
      setInputValue("");
      setErrorMessage(null);
      persistTimed(puzzle, result.state);

      if (isGameFinished(result.state)) {
        recordGameFinished(result.state, puzzle);
        if (
          result.state.status === "won" &&
          settings.confettiEnabled &&
          !settings.reducedMotion
        ) {
          setShowConfetti(true);
          window.setTimeout(() => setShowConfetti(false), 1800);
        }
      } else {
        inputRef.current?.focus();
      }
    } finally {
      window.setTimeout(() => {
        submitLockRef.current = false;
      }, 120);
    }
  };

  const handleUseHint = () => {
    if (!puzzle || !gameState || gameState.status !== "playing") return;
    const { state: nextState, hint } = applyHint(gameState, puzzle);
    if (!hint) return;
    setGameState(nextState);
    persistTimed(puzzle, nextState);
    inputRef.current?.focus();
  };

  if (loadError) {
    return (
      <div
        role="alert"
        className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#F5C2C0] bg-[#FEF3F2] p-8 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{loadError}</p>
      </div>
    );
  }

  if (!assets || !puzzle || !gameState) {
    return (
      <div className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        <div className="flex min-h-[420px] items-center justify-center rounded-2xl bg-[#F3F6F4] p-6 text-sm text-[#4A6359]">
          Preparing Time Attack stage…
        </div>
      </div>
    );
  }

  const isReady = gameState.status === "ready";
  const isPlaying = gameState.status === "playing";
  const finished = isGameFinished(gameState);
  const remainingGuesses = getRemainingGuesses(gameState, puzzle);
  const remainingTimeMs = isReady
    ? duration * 1000
    : (getRemainingTimeMs(gameState, nowMs) ?? 0);
  const isUrgent = isPlaying && remainingTimeMs <= 15_000;
  const totalOpeningCandidates = Math.max(
    1,
    assets.dict.countBetween(puzzle.lower, puzzle.upper)
  );
  const remainingCandidates = finished
    ? 0
    : assets.dict.countBetween(gameState.lower, gameState.upper);
  const narrowedPct = finished
    ? 100
    : Math.max(
        6,
        Math.min(
          100,
          Math.round(((totalOpeningCandidates - remainingCandidates) / totalOpeningCandidates) * 100)
        )
      );
  const canUseHint = isPlaying && getNextHint(gameState, puzzle) !== null;
  const hintsLeft = Math.max(0, puzzle.maxHints - gameState.hintsUsed);
  const bestForDuration = stats.timed.bestTimeMsByDuration?.[duration];

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      {/* Outer Editorial Stage Frame (matching homepage 1040px architecture) */}
      <div className="rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        {/* Stage Header Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#267653]">
            <span aria-hidden="true">✦</span>
            <span>Time Attack · {duration}s Sprint</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-[#4A6359]">
            <span className="tabular-nums">
              Best ({duration}s):{" "}
              <strong className="text-[#172D24]">
                {bestForDuration ? formatDuration(bestForDuration) : "—"}
              </strong>
            </span>
            <span>Classic · 100–300 words</span>
          </div>
        </div>

        {/* Inner Calm Puzzle Canvas (adaptive viewport height like homepage) */}
        <section
          aria-label="Time Attack Middle Word Game board"
          className="relative flex flex-col justify-center overflow-hidden rounded-2xl bg-[#F3F6F4] px-4 py-6 sm:min-h-[clamp(440px,calc(100vh-310px),560px)] sm:px-10 sm:py-8"
        >
          <ConfettiBurst active={showConfetti} />

          {/* Single Compact Control Row: Duration · Countdown · Guesses · Best · Hint */}
          <div className="mx-auto flex w-full max-w-[680px] flex-wrap items-center justify-center gap-2.5">
            <div
              className="inline-flex rounded-xl border border-[#D5E1DA] bg-[#E9F0EC] p-0.5"
              role="group"
              aria-label="Select countdown duration"
            >
              {DURATIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={isPlaying}
                  onClick={() => handleSelectDuration(sec)}
                  className={`min-h-8 rounded-lg px-3 text-xs font-bold transition ${
                    duration === sec
                      ? "bg-white text-[#172D24] shadow-xs"
                      : "text-[#4A6359] hover:text-[#172D24] disabled:opacity-50"
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>

            <div
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 font-[family-name:var(--font-display)] text-sm font-bold tabular-nums ${
                isUrgent
                  ? "bg-[#FEF3F2] text-[#B42318] ring-2 ring-[#B42318]/30"
                  : "bg-[#172D24] text-white"
              }`}
            >
              <IconClock className="h-4 w-4" />
              <span>{formatDuration(remainingTimeMs)}</span>
            </div>

            <span
              className={`inline-flex min-h-9 items-center rounded-xl px-3 text-xs font-bold tabular-nums ${
                remainingGuesses <= 2 && !finished
                  ? "bg-[#FEF5E7] text-[#7A4B08]"
                  : "bg-[#E9F0EC] text-[#172D24]"
              }`}
            >
              {remainingGuesses}/{puzzle.maxGuesses} left
            </span>

            <button
              type="button"
              onClick={() => openStatsModal("timed")}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#E8F5EE] px-3 text-xs font-bold text-[#267653] transition hover:bg-[#267653] hover:text-white"
            >
              <IconChart className="h-3.5 w-3.5" />
              <span>Timed Stats</span>
            </button>

            {isPlaying ? (
              <button
                type="button"
                onClick={handleUseHint}
                disabled={!canUseHint}
                className={`inline-flex min-h-9 items-center gap-1 rounded-xl border px-3 text-xs font-bold transition ${
                  canUseHint
                    ? "border-[#E5A447] bg-[#FEF5E7] text-[#7A4B08] hover:bg-[#FDEBC8]"
                    : "cursor-not-allowed border-[#D5E1DA] bg-white/60 text-[#7A8F86]"
                }`}
              >
                <IconBulb className="h-3.5 w-3.5" />
                <span>{hintsLeft > 0 ? `Hint (${hintsLeft})` : "No hints"}</span>
              </button>
            ) : null}
          </div>

          {/* Ready Gate: Spacious Start Card inside 640px center track */}
          {isReady ? (
            <div className="mx-auto mt-6 w-full max-w-[640px] rounded-2xl border border-[#D5E1DA] bg-white p-6 text-center shadow-xs sm:p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
                Ready to Sprint
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24] sm:text-3xl">
                {duration}-Second Time Attack
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#4A6359] sm:text-base">
                Boundaries stay hidden until you press Start. Solve a Classic Middle Word puzzle
                before the <strong className="text-[#172D24]">{duration}-second</strong> countdown
                hits zero—clock runs on an absolute deadline even if you switch tabs.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-[#F3F6F4] px-3 py-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A6359]">
                    Clock
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24] sm:text-lg">
                    {formatDuration(duration * 1000)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F3F6F4] px-3 py-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A6359]">
                    Guesses
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24] sm:text-lg">
                    10 max
                  </div>
                </div>
                <div className="rounded-xl bg-[#F3F6F4] px-3 py-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A6359]">
                    Range
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24] sm:text-lg">
                    100–300
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartClock}
                className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#267653] px-8 text-base font-bold text-white shadow-xs transition hover:bg-[#1D5D41] active:scale-[0.99]"
              >
                <span>Start {duration}s Time Attack</span>
                <IconArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              {/* Center Puzzle Track: Earlier → Input / Answer → Later */}
              <div className="mx-auto mt-5 w-full max-w-[640px] space-y-3">
                {/* Earlier Boundary Card */}
                <div className="overflow-hidden rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
                  <div className="h-1.5 w-full bg-[#E9F0EC]">
                    <div
                      className="h-full rounded-r-full bg-[#387AC1] transition-all duration-300"
                      style={{ width: `${narrowedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-6 py-3.5 sm:py-4">
                    <div className="min-w-0">
                      <div className="break-words font-[family-name:var(--font-display)] text-[25px] font-bold uppercase leading-tight tracking-tight text-[#172D24] sm:text-[32px]">
                        {gameState.lower}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#EDF5FC] px-3 py-1 text-xs font-bold text-[#1D5694]">
                      before
                    </span>
                  </div>
                </div>

                {/* Middle Slot: Live Fast Input or Revealed Answer */}
                {!finished ? (
                  <form onSubmit={handleSubmit} noValidate>
                    <label htmlFor="timed-guess-input" className="sr-only">
                      Enter a word between {gameState.lower} and {gameState.upper}
                    </label>
                    <div className="relative flex items-center rounded-2xl border-2 border-[#267653] bg-white p-1.5 shadow-sm focus-within:ring-4 focus-within:ring-[#267653]/15">
                      <input
                        ref={inputRef}
                        id="timed-guess-input"
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={inputValue}
                        onChange={(e) => {
                          setInputValue(e.target.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        placeholder="Type fast & press Enter"
                        className="min-h-[52px] w-full flex-1 bg-transparent px-4 text-lg font-semibold text-[#172D24] placeholder:font-normal placeholder:text-[#6B8278] focus:outline-none focus-visible:outline-none sm:text-[19px]"
                      />
                      <button
                        type="submit"
                        aria-label="Submit guess"
                        className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#267653] px-5 text-[15px] font-bold text-white transition hover:bg-[#1D5D41] active:scale-[0.98]"
                      >
                        <span>Guess</span>
                        <IconArrowRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#4A6359]">
                      <span className="font-semibold tabular-nums">
                        {remainingCandidates.toLocaleString()}{" "}
                        {remainingCandidates === 1 ? "word" : "words"} between
                      </span>
                      {gameState.hints.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {gameState.hints.map((h) => (
                            <span
                              key={h.kind}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E5A447] bg-[#FEF5E7] px-2 py-0.5 text-[11px] font-bold text-[#7A4B08]"
                            >
                              <IconBulb className="h-3 w-3" />
                              <span>{h.value}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span>Invalid guesses never cost a turn</span>
                      )}
                    </div>

                    {errorMessage ? (
                      <p
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 rounded-xl bg-[#FEF3F2] px-3.5 py-2 text-sm font-semibold text-[#B42318]"
                      >
                        <IconAlert className="h-4 w-4 shrink-0" />
                        <span>{errorMessage}</span>
                      </p>
                    ) : null}
                  </form>
                ) : (
                  <div
                    className={`rounded-2xl border-2 px-5 py-3.5 text-center shadow-xs ${
                      gameState.status === "won"
                        ? "border-[#267653] bg-[#E8F5EE]"
                        : "border-[#B42318]/40 bg-[#FEF3F2]"
                    }`}
                  >
                    <div className="text-xs font-bold uppercase tracking-wider">
                      {gameState.status === "won" ? (
                        <span className="inline-flex items-center gap-1 text-[#267653]">
                          <IconCheck className="h-4 w-4" />
                          <span>Beat the Clock!</span>
                        </span>
                      ) : (
                        <span className="text-[#B42318]">
                          {gameState.lostReason === "timeout" ? "Time's Up!" : "Out of Guesses"}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 break-words font-[family-name:var(--font-display)] text-[30px] font-bold uppercase tracking-tight text-[#172D24] sm:text-[36px]">
                      {puzzle.target}
                    </div>
                  </div>
                )}

                {/* Later Boundary Card */}
                <div className="overflow-hidden rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
                  <div className="h-1.5 w-full bg-[#E9F0EC]">
                    <div
                      className="h-full rounded-r-full bg-[#267653] transition-all duration-300"
                      style={{ width: `${narrowedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-6 py-3.5 sm:py-4">
                    <div className="min-w-0">
                      <div className="break-words font-[family-name:var(--font-display)] text-[25px] font-bold uppercase leading-tight tracking-tight text-[#172D24] sm:text-[32px]">
                        {gameState.upper}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#FEF5E7] px-3 py-1 text-xs font-bold text-[#7A4B08]">
                      after
                    </span>
                  </div>
                </div>
              </div>

              {/* Result Actions Panel */}
              {finished ? (
                <div className="mx-auto mt-4 w-full max-w-[640px] rounded-2xl border border-[#D5E1DA] bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                        {gameState.status === "won"
                          ? `Solved in ${formatDuration(getElapsedMs(gameState, gameState.finishedAt))}!`
                          : gameState.lostReason === "timeout"
                            ? "Time's up!"
                            : "Out of guesses"}
                      </h2>
                      <p className="mt-0.5 text-sm text-[#4A6359]">
                        {gameState.status === "won"
                          ? `${gameState.guesses.length}/${puzzle.maxGuesses} guesses · ${duration}s Time Attack`
                          : `The hidden word was "${puzzle.target}".`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setShareModalOpen(true)}
                      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
                    >
                      <IconShare className="h-4 w-4" />
                      <span>Share Result</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (downloadShareCardPng(gameState, puzzle)) {
                          setImageSaved(true);
                          window.setTimeout(() => setImageSaved(false), 2000);
                        }
                      }}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
                    >
                      {imageSaved ? (
                        <IconCheck className="h-4 w-4 text-[#267653]" />
                      ) : (
                        <IconDownload className="h-4 w-4" />
                      )}
                      <span>{imageSaved ? "Saved PNG" : "Score Card"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => prepareFreshRound(assets, duration)}
                      className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
                    >
                      <IconRefresh className="h-4 w-4" />
                      <span>New Sprint</span>
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Scrollable Guess History */}
              {gameState.guesses.length > 0 ? (
                <div className="mx-auto mt-4 w-full max-w-[640px] border-t border-[#D5E1DA] pt-3">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#4A6359]">
                    <span>Guess History ({gameState.guesses.length})</span>
                    <span>Dictionary Distance</span>
                  </div>
                  <ol className="mt-2 max-h-[140px] space-y-1.5 overflow-y-auto pr-0.5">
                    {[...gameState.guesses].reverse().map((entry, idx) => {
                      const num = gameState.guesses.length - idx;
                      return (
                        <li
                          key={`${entry.word}-${num}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EDE8] bg-white px-4 py-2"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#F3F6F4] text-xs font-bold text-[#4A6359]">
                              {num}
                            </span>
                            <span className="font-[family-name:var(--font-display)] font-bold text-[#172D24]">
                              {entry.word}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-bold">
                            {entry.direction !== "exact" ? (
                              <span className="text-[#4A6359] tabular-nums">
                                {entry.distance.toLocaleString()} away
                              </span>
                            ) : null}
                            {entry.direction === "exact" ? (
                              <span className="rounded-lg bg-[#267653] px-2.5 py-1 text-white">
                                Exact match
                              </span>
                            ) : entry.direction === "later" ? (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-2.5 py-1 text-[#1D5694]">
                                <IconArrowDown className="h-3.5 w-3.5" /> Answer is later
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-2.5 py-1 text-[#7A4B08]">
                                <IconArrowUp className="h-3.5 w-3.5" /> Answer is earlier
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}
            </>
          )}
        </section>

        {/* Bottom Utility Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
            >
              <IconShare className="h-4 w-4" />
              <span>Share</span>
            </button>
            <Link
              href="/unlimited"
              className="inline-flex min-h-9 items-center rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#4A6359] transition hover:border-[#267653] hover:text-[#172D24]"
            >
              Untimed Practice →
            </Link>
          </div>
          <span className="text-xs text-[#4A6359]">
            Absolute deadline · Best times saved locally
          </span>
        </div>
      </div>

      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        gameState={gameState}
        puzzle={puzzle}
      />
    </div>
  );
}
