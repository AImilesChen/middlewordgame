"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
import {
  buildShareText,
  downloadShareCardPng,
  formatDuration,
  shareTextOrCopy,
} from "@/lib/share";
import { trackEvent } from "@/lib/analytics";
import { useStats } from "./StatsContext";
import { ConfettiBurst } from "./ConfettiBurst";
import {
  IconAlert,
  IconArrowDown,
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
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "shared" | "fallback">("idle");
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
      setShareStatus("idle");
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

  const handleShare = async () => {
    if (!gameState || !puzzle) return;
    const text = buildShareText(gameState, puzzle, "https://middlewordgame.win/timed");
    const outcome = await shareTextOrCopy(text, "Middle Word Time Attack");
    if (outcome === "webshare") {
      setShareStatus("shared");
      window.setTimeout(() => setShareStatus("idle"), 2500);
    } else if (outcome === "clipboard") {
      setShareStatus("copied");
      window.setTimeout(() => setShareStatus("idle"), 2500);
    } else {
      setShareStatus("fallback");
    }
  };

  if (loadError) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-[580px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{loadError}</p>
      </div>
    );
  }

  if (!assets || !puzzle || !gameState) {
    return (
      <div className="mx-auto max-w-[580px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
        Preparing Time Attack board…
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
  const remainingCandidates = finished
    ? 0
    : assets.dict.countBetween(gameState.lower, gameState.upper);
  const canUseHint = isPlaying && getNextHint(gameState, puzzle) !== null;
  const hintsLeft = Math.max(0, puzzle.maxHints - gameState.hintsUsed);
  const bestForDuration = stats.timed.bestTimeMsByDuration?.[duration];
  const shareText = finished
    ? buildShareText(gameState, puzzle, "https://middlewordgame.win/timed")
    : "";

  return (
    <div className="mx-auto max-w-[580px]">
      {/* Duration Selector + Stats Button */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] p-1"
          role="group"
          aria-label="Select countdown duration"
        >
          {DURATIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              disabled={isPlaying}
              onClick={() => handleSelectDuration(sec)}
              className={`min-h-10 rounded-lg px-3.5 text-sm font-bold transition ${
                duration === sec
                  ? "bg-[#267653] text-white shadow-xs"
                  : "text-[#4A6359] hover:text-[#172D24] disabled:opacity-50"
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openStatsModal("timed")}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-semibold text-[#172D24] transition hover:border-[#267653]"
        >
          <IconChart className="h-4 w-4 text-[#267653]" />
          <span>
            Best ({duration}s):{" "}
            <strong>{bestForDuration ? formatDuration(bestForDuration) : "—"}</strong>
          </span>
        </button>
      </div>

      {/* Main Timed Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-4 shadow-xs sm:p-6">
        <ConfettiBurst active={showConfetti} />

        {/* Top HUD: Big Countdown + Guesses Left */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E1DA] pb-3">
          <div
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 font-[family-name:var(--font-display)] text-lg font-bold tabular-nums ${
              isUrgent
                ? "bg-[#FEF3F2] text-[#B42318]"
                : "bg-[#172D24] text-white"
            }`}
          >
            <IconClock className="h-4 w-4" />
            <span>{formatDuration(remainingTimeMs)}</span>
          </div>

          <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#172D24] tabular-nums">
            Guesses left: <strong>{remainingGuesses}</strong>/{puzzle.maxGuesses}
          </span>
        </div>

        {/* Ready Gate: Boundaries stay hidden until Start is clicked */}
        {isReady ? (
          <div className="my-6 rounded-2xl border border-[#D5E1DA] bg-white p-6 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              {duration}-Second Time Attack
            </h2>
            <p className="mt-2 text-sm text-[#4A6359]">
              Solve a Classic Middle Word puzzle (100–300 candidates, 10 guesses) before the{" "}
              <strong>{duration}-second</strong> clock hits zero. The countdown runs on an absolute
              deadline and continues if you switch tabs.
            </p>
            <button
              type="button"
              onClick={handleStartClock}
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-7 text-base font-bold text-white transition hover:bg-[#1D5D41]"
            >
              Start {duration}s Time Attack
            </button>
          </div>
        ) : (
          <>
            {/* Boundaries */}
            <div className="mt-4 space-y-2.5">
              <div className="rounded-xl border border-[#D5E1DA] bg-white px-4 py-3 text-center">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D5694]">
                  Earlier Boundary (A →)
                </div>
                <div className="mt-0.5 break-words font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight text-[#172D24] sm:text-[34px]">
                  {gameState.lower}
                </div>
              </div>

              <div
                className={`rounded-xl border-2 px-4 py-3.5 text-center ${
                  gameState.status === "won"
                    ? "border-[#267653] bg-[#E8F5EE]"
                    : gameState.status === "lost"
                      ? "border-[#B42318]/40 bg-[#FEF3F2]"
                      : "border-dashed border-[#267653]/50 bg-white/80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
                  {gameState.status === "won" ? (
                    <span className="inline-flex items-center gap-1 text-[#267653]">
                      <IconCheck className="h-4 w-4" />
                      <span>Beat the Clock!</span>
                    </span>
                  ) : gameState.status === "lost" ? (
                    <span className="text-[#B42318]">
                      {gameState.lostReason === "timeout" ? "Time's Up!" : "Out of Guesses"}
                    </span>
                  ) : (
                    <>
                      <span className="text-[#267653]">Hidden Middle Word</span>
                      <span className="rounded-full bg-[#F3F6F4] px-2.5 py-0.5 text-[11px] font-bold text-[#4A6359] tabular-nums">
                        {remainingCandidates.toLocaleString()} words between
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-1 break-words font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight text-[#172D24] sm:text-[36px]">
                  {finished ? puzzle.target : "? ? ?"}
                </div>

                {gameState.hints.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                    {gameState.hints.map((h) => (
                      <span
                        key={h.kind}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5A447] bg-[#FEF5E7] px-2.5 py-1 text-xs font-semibold text-[#7A4B08]"
                      >
                        <IconBulb className="h-3.5 w-3.5" />
                        <span>{h.value}</span>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="rounded-xl border border-[#D5E1DA] bg-white px-4 py-3 text-center">
                <div className="break-words font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight text-[#172D24] sm:text-[34px]">
                  {gameState.upper}
                </div>
                <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#7A4B08]">
                  Later Boundary (→ Z)
                </div>
              </div>
            </div>

            {/* Active Input */}
            {!finished ? (
              <form onSubmit={handleSubmit} className="mt-4" noValidate>
                <div className="flex flex-col gap-2 sm:flex-row">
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
                    placeholder="Type fast & press Enter"
                    className="min-h-12 w-full flex-1 rounded-xl border border-[#C2D4CA] bg-white px-4 font-medium text-[#172D24] focus:border-[#267653]"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-[#267653] px-6 text-base font-bold text-white transition hover:bg-[#1D5D41]"
                  >
                    Guess
                  </button>
                </div>

                {errorMessage ? (
                  <p
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#FEF3F2] px-3 py-2 text-sm font-medium text-[#B42318]"
                  >
                    <IconAlert className="h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </p>
                ) : null}

                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleUseHint}
                    disabled={!canUseHint}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                      canUseHint
                        ? "border-[#E5A447] bg-[#FEF5E7] text-[#7A4B08]"
                        : "cursor-not-allowed border-[#D5E1DA] bg-white/60 text-[#7A8F86]"
                    }`}
                  >
                    <IconBulb className="h-4 w-4" />
                    <span>{hintsLeft > 0 ? `Hint (${hintsLeft} left)` : "No hints left"}</span>
                  </button>
                  <span className="text-xs text-[#4A6359]">Invalid guesses don&apos;t cost a turn</span>
                </div>
              </form>
            ) : (
              <div className="mt-4 rounded-xl border border-[#D5E1DA] bg-white p-4 sm:p-5">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  {gameState.status === "won"
                    ? `Solved in ${formatDuration(getElapsedMs(gameState, gameState.finishedAt))}!`
                    : gameState.lostReason === "timeout"
                      ? "Time's up!"
                      : "Out of guesses"}
                </h2>
                <p className="mt-1 text-sm text-[#4A6359]">
                  {gameState.status === "won"
                    ? `${gameState.guesses.length}/${puzzle.maxGuesses} guesses · ${duration}s Time Attack`
                    : `The hidden word was "${puzzle.target}".`}
                </p>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
                  >
                    {shareStatus === "copied" || shareStatus === "shared" ? (
                      <>
                        <IconCheck className="h-4 w-4" />
                        <span>{shareStatus === "shared" ? "Shared!" : "Copied!"}</span>
                      </>
                    ) : (
                      <>
                        <IconShare className="h-4 w-4" />
                        <span>Share Result</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (downloadShareCardPng(gameState, puzzle)) {
                        setImageSaved(true);
                        window.setTimeout(() => setImageSaved(false), 2000);
                      }
                    }}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-4 text-sm font-bold text-[#172D24]"
                  >
                    {imageSaved ? <IconCheck className="h-4 w-4 text-[#267653]" /> : <IconDownload className="h-4 w-4" />}
                    <span>{imageSaved ? "Saved" : "Card"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => prepareFreshRound(assets, duration)}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24]"
                  >
                    <IconRefresh className="h-4 w-4" />
                    <span>New Round</span>
                  </button>
                </div>

                {shareStatus === "fallback" ? (
                  <textarea
                    readOnly
                    value={shareText}
                    rows={5}
                    onFocus={(e) => e.currentTarget.select()}
                    className="mt-3 w-full rounded-lg border border-[#D5E1DA] bg-[#F3F6F4] p-2 font-mono text-xs text-[#172D24]"
                  />
                ) : null}
              </div>
            )}

            {/* Guess History */}
            {gameState.guesses.length > 0 ? (
              <ol className="mt-4 space-y-2 border-t border-[#D5E1DA] pt-4">
                {[...gameState.guesses].reverse().map((entry, idx) => {
                  const num = gameState.guesses.length - idx;
                  return (
                    <li
                      key={`${entry.word}-${num}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EDE8] bg-white px-3.5 py-2"
                    >
                      <span className="font-[family-name:var(--font-display)] font-bold text-[#172D24]">
                        {num}. {entry.word}
                      </span>
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {entry.direction !== "exact" ? (
                          <span className="text-[#4A6359] tabular-nums">
                            {entry.distance.toLocaleString()} away
                          </span>
                        ) : null}
                        {entry.direction === "exact" ? (
                          <span className="rounded-lg bg-[#267653] px-2 py-0.5 text-white">Exact</span>
                        ) : entry.direction === "later" ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-2 py-0.5 text-[#1D5694]">
                            <IconArrowDown className="h-3 w-3" /> Later
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-2 py-0.5 text-[#7A4B08]">
                            <IconArrowUp className="h-3 w-3" /> Earlier
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
