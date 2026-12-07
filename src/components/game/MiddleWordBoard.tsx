"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DIFFICULTY_CONFIGS,
  DICTIONARY_VERSION,
  type Difficulty,
  type GameState,
  type Puzzle,
} from "@/lib/types";
import {
  loadGameAssets,
  resetAssetCacheForRetry,
  resolveDailyPuzzle,
  type LoadedGameAssets,
} from "@/lib/dictionary/loader";
import {
  generatePuzzle,
  getMsUntilNextUtcMidnight,
  getUtcDateString,
  validatePuzzleIntegrity,
} from "@/lib/puzzle-generator";
import {
  applyHint,
  createInitialGameState,
  getElapsedMs,
  getNextHint,
  getRemainingGuesses,
  isAssistedGame,
  isGameFinished,
  submitGuess,
} from "@/lib/game-engine";
import {
  getBrowserStorage,
  isStringArray,
  isValidGameState,
  isValidPuzzle,
  safeReadJson,
  safeRemoveKey,
  safeWriteJson,
  STORAGE_KEYS,
} from "@/lib/storage";
import {
  buildShareText,
  downloadShareCardPng,
  formatCountdown,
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

interface MiddleWordBoardProps {
  mode: "daily" | "unlimited" | "archive";
  lockedDifficulty?: Difficulty;
  archiveDateUtc?: string;
  onGameFinished?: () => void;
}

type LoadStatus = "loading" | "ready" | "error";

export function MiddleWordBoard({
  mode,
  lockedDifficulty,
  archiveDateUtc,
  onGameFinished,
}: MiddleWordBoardProps) {
  const { stats, settings, storageAvailable, openStatsModal, recordGameFinished, updateSettings } =
    useStats();

  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);

  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("classic");
  const [pendingDifficulty, setPendingDifficulty] = useState<Difficulty | null>(null);

  const [inputValue, setInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const [corruptNotice, setCorruptNotice] = useState(false);
  const [storageWarningDismissed, setStorageWarningDismissed] = useState(false);
  const [newDayAvailableUtc, setNewDayAvailableUtc] = useState<string | null>(null);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [countdownMs, setCountdownMs] = useState<number>(0);

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "shared" | "fallback">("idle");
  const [imageSaved, setImageSaved] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const submitLockRef = useRef(false);

  const persistState = useCallback(
    (nextPuzzle: Puzzle, nextState: GameState) => {
      const storage = getBrowserStorage();
      if (!storage) return;
      if (nextPuzzle.mode === "daily" && nextPuzzle.date) {
        safeWriteJson(storage, STORAGE_KEYS.daily(nextPuzzle.date), nextState);
      } else if (nextPuzzle.mode === "archive" && nextPuzzle.date) {
        safeWriteJson(storage, STORAGE_KEYS.archive(nextPuzzle.date), nextState);
      } else if (nextPuzzle.mode === "unlimited") {
        if (lockedDifficulty) {
          safeWriteJson(storage, STORAGE_KEYS.unlimitedPuzzleByDifficulty(lockedDifficulty), nextPuzzle);
          safeWriteJson(storage, STORAGE_KEYS.unlimitedByDifficulty(lockedDifficulty), nextState);
        } else {
          safeWriteJson(storage, STORAGE_KEYS.unlimitedPuzzle, nextPuzzle);
          safeWriteJson(storage, STORAGE_KEYS.unlimited, nextState);
        }
      }
    },
    [lockedDifficulty]
  );

  const startFreshUnlimited = useCallback(
    (loaded: LoadedGameAssets, targetDifficulty: Difficulty) => {
      const storage = getBrowserStorage();
      const recentRes = safeReadJson(storage, STORAGE_KEYS.recentUnlimitedTargets, isStringArray);
      const recentTargets = recentRes.data ?? [];

      const uniqueSeed = `unlimited:${DICTIONARY_VERSION}:${targetDifficulty}:${Date.now()}:${Math.random()
        .toString(36)
        .slice(2, 10)}`;
      const nextPuzzle = generatePuzzle({
        dict: loaded.dict,
        answers: loaded.answers,
        difficulty: targetDifficulty,
        mode: "unlimited",
        seed: uniqueSeed,
        id: `unl-${targetDifficulty}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        excludeTargets: new Set(recentTargets),
      });

      const nextState = createInitialGameState(nextPuzzle);
      const updatedRecent = [...recentTargets, nextPuzzle.target].slice(-50);

      setDifficulty(targetDifficulty);
      setPuzzle(nextPuzzle);
      setGameState(nextState);
      setInputValue("");
      setErrorMessage(null);
      setCopyStatus("idle");
      setImageSaved(false);
      setShowConfetti(false);
      setCorruptNotice(false);

      if (storage) {
        safeWriteJson(storage, STORAGE_KEYS.recentUnlimitedTargets, updatedRecent);
        if (lockedDifficulty) {
          safeWriteJson(storage, STORAGE_KEYS.unlimitedPuzzleByDifficulty(lockedDifficulty), nextPuzzle);
          safeWriteJson(storage, STORAGE_KEYS.unlimitedByDifficulty(lockedDifficulty), nextState);
        } else {
          safeWriteJson(storage, STORAGE_KEYS.unlimitedPuzzle, nextPuzzle);
          safeWriteJson(storage, STORAGE_KEYS.unlimited, nextState);
          updateSettings({ lastUnlimitedDifficulty: targetDifficulty });
        }
      }
      trackEvent("new_game", { mode: "unlimited", difficulty: targetDifficulty });
    },
    [lockedDifficulty, updateSettings]
  );

  const loadDailyForDate = useCallback(
    (loaded: LoadedGameAssets, dateUtc: string, asArchive: boolean = false) => {
      const basePuzzle = resolveDailyPuzzle(loaded, dateUtc);
      const targetPuzzle: Puzzle = asArchive
        ? { ...basePuzzle, mode: "archive", id: `archive-${basePuzzle.dictionaryVersion}-${dateUtc}` }
        : basePuzzle;
      const storage = getBrowserStorage();
      const storageKey = asArchive ? STORAGE_KEYS.archive(dateUtc) : STORAGE_KEYS.daily(dateUtc);
      const saved = safeReadJson(storage, storageKey, isValidGameState);

      let initialState = createInitialGameState(targetPuzzle);
      if (
        saved.data &&
        saved.data.puzzleId === targetPuzzle.id &&
        saved.data.dictionaryVersion === targetPuzzle.dictionaryVersion
      ) {
        initialState = saved.data;
        setCorruptNotice(false);
      } else if (saved.corrupted) {
        setCorruptNotice(true);
      } else {
        setCorruptNotice(false);
      }

      setDifficulty("classic");
      setPuzzle(targetPuzzle);
      setGameState(initialState);
      setInputValue("");
      setErrorMessage(null);
      setCopyStatus("idle");
      setImageSaved(false);
      setShowConfetti(false);
      setNewDayAvailableUtc(null);
    },
    []
  );

  const initializeGame = useCallback(async () => {
    setLoadStatus("loading");
    setLoadError(null);
    try {
      const loaded = await loadGameAssets();
      setAssets(loaded);

      if (mode === "daily") {
        const todayUtc = getUtcDateString(new Date());
        loadDailyForDate(loaded, todayUtc, false);
      } else if (mode === "archive") {
        const targetDate = archiveDateUtc || getUtcDateString(new Date());
        loadDailyForDate(loaded, targetDate, true);
      } else {
        const storage = getBrowserStorage();
        const puzzleKey = lockedDifficulty
          ? STORAGE_KEYS.unlimitedPuzzleByDifficulty(lockedDifficulty)
          : STORAGE_KEYS.unlimitedPuzzle;
        const stateKey = lockedDifficulty
          ? STORAGE_KEYS.unlimitedByDifficulty(lockedDifficulty)
          : STORAGE_KEYS.unlimited;
        const savedPuzzle = safeReadJson(storage, puzzleKey, isValidPuzzle);
        const savedState = safeReadJson(storage, stateKey, isValidGameState);

        if (
          savedPuzzle.data &&
          savedState.data &&
          savedPuzzle.data.id === savedState.data.puzzleId &&
          savedPuzzle.data.dictionaryVersion === loaded.dict.version &&
          (!lockedDifficulty || savedPuzzle.data.difficulty === lockedDifficulty) &&
          validatePuzzleIntegrity(savedPuzzle.data, loaded.dict).ok
        ) {
          setDifficulty(savedPuzzle.data.difficulty);
          setPuzzle(savedPuzzle.data);
          setGameState(savedState.data);
          setCorruptNotice(false);
        } else {
          if (savedPuzzle.corrupted || savedState.corrupted) {
            setCorruptNotice(true);
          }
          startFreshUnlimited(loaded, lockedDifficulty ?? (settings.lastUnlimitedDifficulty || "classic"));
        }
      }

      setLoadStatus("ready");
    } catch (err) {
      setLoadStatus("error");
      setLoadError(
        err instanceof Error ? err.message : "Could not load the word dictionary. Please try again."
      );
    }
  }, [
    archiveDateUtc,
    loadDailyForDate,
    lockedDifficulty,
    mode,
    settings.lastUnlimitedDifficulty,
    startFreshUnlimited,
  ]);

  useEffect(() => {
    void initializeGame();
    // Only re-initialize when switching mode, lockedDifficulty, or archiveDateUtc
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lockedDifficulty, archiveDateUtc]);

  // Live timer + UTC midnight countdown & rollover detection
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setNowMs(now.getTime());
      if (mode === "daily") {
        setCountdownMs(getMsUntilNextUtcMidnight(now));
        const currentUtc = getUtcDateString(now);
        if (puzzle?.date && currentUtc !== puzzle.date) {
          setNewDayAvailableUtc(currentUtc);
        }
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [mode, puzzle?.date]);

  const handleRetryLoad = () => {
    resetAssetCacheForRetry();
    void initializeGame();
  };

  const handleResetCorruptedDaily = () => {
    if (!assets || !puzzle?.date) return;
    const storage = getBrowserStorage();
    safeRemoveKey(storage, STORAGE_KEYS.daily(puzzle.date));
    const fresh = createInitialGameState(puzzle);
    setGameState(fresh);
    setCorruptNotice(false);
    persistState(puzzle, fresh);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    if (!assets || !puzzle || !gameState || isGameFinished(gameState)) return;

    submitLockRef.current = true;
    try {
      const wasReady = gameState.status === "ready";
      const result = submitGuess(gameState, puzzle, inputValue, assets.dict, Date.now());

      if (!result.validation.valid) {
        setErrorMessage(result.validation.errorMessage ?? "Invalid guess");
        trackEvent("invalid_guess", {
          mode: puzzle.mode,
          difficulty: puzzle.difficulty,
          reason: result.validation.errorCode,
        });
        inputRef.current?.focus();
        return;
      }

      if (wasReady) {
        trackEvent("game_start", { mode: puzzle.mode, difficulty: puzzle.difficulty });
      }
      trackEvent("guess_submit", {
        mode: puzzle.mode,
        difficulty: puzzle.difficulty,
        guessNumber: result.state.guesses.length,
        direction: result.entry?.direction,
      });

      setGameState(result.state);
      setInputValue("");
      setErrorMessage(null);
      persistState(puzzle, result.state);

      if (result.entry) {
        if (result.entry.direction === "exact") {
          setLiveAnnouncement(`Correct! The hidden word is ${puzzle.target}.`);
        } else {
          const dirText =
            result.entry.direction === "later" ? "Answer is later" : "Answer is earlier";
          setLiveAnnouncement(
            `${result.entry.word}: ${result.entry.distance} words away. ${dirText}. ${result.entry.remainingAfter} candidate words left.`
          );
        }
      }

      if (isGameFinished(result.state)) {
        recordGameFinished(result.state, puzzle);
        onGameFinished?.();
        const elapsedSec = Math.round(getElapsedMs(result.state, result.state.finishedAt) / 1000);
        trackEvent("game_complete", {
          mode: puzzle.mode,
          difficulty: puzzle.difficulty,
          outcome: result.state.status,
          guesses: result.state.guesses.length,
          hints: result.state.hintsUsed,
          durationSeconds: elapsedSec,
        });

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
    if (!puzzle || !gameState || isGameFinished(gameState)) return;
    const { state: nextState, hint } = applyHint(gameState, puzzle);
    if (!hint) return;
    setGameState(nextState);
    persistState(puzzle, nextState);
    setLiveAnnouncement(`Hint unlocked: ${hint.value}`);
    trackEvent("hint_used", {
      mode: puzzle.mode,
      difficulty: puzzle.difficulty,
      hintKind: hint.kind,
      hintsUsed: nextState.hintsUsed,
    });
    inputRef.current?.focus();
  };

  const handleSelectDifficulty = (nextDiff: Difficulty) => {
    if (mode !== "unlimited" || !assets) return;
    if (nextDiff === difficulty && gameState && !isGameFinished(gameState)) return;

    if (gameState && gameState.status === "playing") {
      setPendingDifficulty(nextDiff);
      return;
    }
    startFreshUnlimited(assets, nextDiff);
  };

  const handleConfirmDifficultyChange = () => {
    if (!assets || !pendingDifficulty) return;
    const targetDiff = pendingDifficulty;
    setPendingDifficulty(null);
    startFreshUnlimited(assets, targetDiff);
  };

  const handleShare = async () => {
    if (!gameState || !puzzle) return;
    const text = buildShareText(gameState, puzzle);
    trackEvent("share_click", { mode: puzzle.mode, difficulty: puzzle.difficulty });
    const outcome = await shareTextOrCopy(text, "Middle Word Game");
    if (outcome === "webshare") {
      setCopyStatus("shared");
      trackEvent("share_success", { mode: puzzle.mode, difficulty: puzzle.difficulty, method: "webshare" });
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } else if (outcome === "clipboard") {
      setCopyStatus("copied");
      trackEvent("share_success", { mode: puzzle.mode, difficulty: puzzle.difficulty, method: "clipboard" });
      window.setTimeout(() => setCopyStatus("idle"), 2500);
    } else {
      setCopyStatus("fallback");
    }
  };

  const handleSaveCard = () => {
    if (!gameState || !puzzle) return;
    const ok = downloadShareCardPng(gameState, puzzle);
    if (ok) {
      setImageSaved(true);
      trackEvent("share_success", { mode: puzzle.mode, difficulty: puzzle.difficulty, method: "png_card" });
      window.setTimeout(() => setImageSaved(false), 2500);
    }
  };

  // Loading state
  if (loadStatus === "loading") {
    return (
      <div className="mx-auto w-full max-w-[580px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="h-6 w-32 animate-pulse rounded-lg bg-[#E5EDE8]" />
          <div className="h-6 w-24 animate-pulse rounded-lg bg-[#E5EDE8]" />
        </div>
        <div className="mt-5 space-y-3">
          <div className="h-18 animate-pulse rounded-xl bg-white" />
          <div className="h-20 animate-pulse rounded-xl bg-[#E5EDE8]" />
          <div className="h-18 animate-pulse rounded-xl bg-white" />
        </div>
        <div className="mt-5 h-12 animate-pulse rounded-xl bg-white" />
        <p className="mt-3 text-center text-xs text-[#4A6359]">Loading English dictionary…</p>
      </div>
    );
  }

  // Error state (never generates a broken puzzle)
  if (loadStatus === "error" || !assets || !puzzle || !gameState) {
    return (
      <div
        role="alert"
        className="mx-auto w-full max-w-[580px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center"
      >
        <IconAlert className="mx-auto h-8 w-8 text-[#B42318]" />
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-lg font-bold text-[#7A271A]">
          Unable to load today&apos;s puzzle
        </h2>
        <p className="mt-1.5 text-sm text-[#7A271A]/90">
          {loadError || "A network issue interrupted dictionary loading."}
        </p>
        <button
          type="button"
          onClick={handleRetryLoad}
          className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#267653] px-5 text-sm font-semibold text-white transition hover:bg-[#1D5D41]"
        >
          <IconRefresh className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const finished = isGameFinished(gameState);
  const remainingGuesses = getRemainingGuesses(gameState, puzzle);
  const remainingCandidates = finished
    ? 0
    : assets.dict.countBetween(gameState.lower, gameState.upper);
  const elapsedMs = getElapsedMs(gameState, nowMs);
  const hintsLeft = Math.max(0, puzzle.maxHints - gameState.hintsUsed);
  const canUseHint = !finished && getNextHint(gameState, puzzle) !== null;
  const shareText = finished ? buildShareText(gameState, puzzle) : "";
  const activeStatsBucket =
    mode === "daily" ? stats.daily : mode === "archive" ? stats.archive : stats.unlimited;

  return (
    <div className="mx-auto w-full max-w-[580px]">
      {/* Mode Switch Bar */}
      {mode !== "archive" ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] p-1"
            role="navigation"
            aria-label="Game mode switch"
          >
            <Link
              href="/"
              onClick={() => trackEvent("mode_switch", { to: "daily" })}
              className={`inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold transition ${
                mode === "daily"
                  ? "bg-[#267653] text-white shadow-xs"
                  : "text-[#4A6359] hover:text-[#172D24]"
              }`}
            >
              Daily Challenge
            </Link>
            <Link
              href="/unlimited"
              onClick={() => trackEvent("mode_switch", { to: "unlimited" })}
              className={`inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold transition ${
                mode === "unlimited"
                  ? "bg-[#267653] text-white shadow-xs"
                  : "text-[#4A6359] hover:text-[#172D24]"
              }`}
            >
              Unlimited
            </Link>
          </div>

          <button
            type="button"
            onClick={() => openStatsModal(mode)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-semibold text-[#172D24] transition hover:border-[#267653]"
          >
            <IconChart className="h-4 w-4 text-[#267653]" />
            <span>
              Streak: <strong>{activeStatsBucket.currentStreak}</strong>
            </span>
          </button>
        </div>
      ) : null}

      {/* Unlimited Difficulty Selector (hidden on locked /easy and /hard pages) */}
      {mode === "unlimited" && !lockedDifficulty ? (
        <div className="mb-3 rounded-xl border border-[#D5E1DA] bg-white p-2.5">
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Select difficulty">
            {(["easy", "classic", "hard"] as const).map((diff) => {
              const cfg = DIFFICULTY_CONFIGS[diff];
              const isActive = difficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => handleSelectDifficulty(diff)}
                  aria-pressed={isActive}
                  className={`min-h-11 rounded-lg px-2 py-1.5 text-center transition ${
                    isActive
                      ? "bg-[#172D24] text-white"
                      : "bg-[#F3F6F4] text-[#172D24] hover:bg-[#E5EDE8]"
                  }`}
                >
                  <div className="text-sm font-bold">{cfg.label}</div>
                  <div
                    className={`text-[11px] ${
                      isActive ? "text-white/80" : "text-[#4A6359]"
                    }`}
                  >
                    {cfg.minCandidates}–{cfg.maxCandidates} words
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Abandon Confirmation Banner when switching difficulty mid-game */}
      {pendingDifficulty ? (
        <div
          role="alertdialog"
          aria-labelledby="abandon-title"
          className="mb-3 rounded-xl border border-[#E5A447] bg-[#FEF5E7] p-4"
        >
          <p id="abandon-title" className="text-sm font-semibold text-[#7A4B08]">
            Switch to {DIFFICULTY_CONFIGS[pendingDifficulty].label} and abandon your current game?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleConfirmDifficultyChange}
              className="min-h-11 flex-1 rounded-xl bg-[#267653] px-3 text-sm font-semibold text-white hover:bg-[#1D5D41]"
            >
              Switch Difficulty
            </button>
            <button
              type="button"
              onClick={() => setPendingDifficulty(null)}
              className="min-h-11 flex-1 rounded-xl border border-[#D5E1DA] bg-white px-3 text-sm font-semibold text-[#172D24]"
            >
              Keep Playing
            </button>
          </div>
        </div>
      ) : null}

      {/* Storage Unavailable or Corrupt Data Notices */}
      {!storageAvailable && !storageWarningDismissed ? (
        <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-[#E5A447] bg-[#FEF5E7] px-3.5 py-2.5 text-xs text-[#7A4B08]">
          <span>
            Browser storage is disabled. You can keep playing normally, but progress and streaks
            cannot be saved on this device.
          </span>
          <button
            type="button"
            onClick={() => setStorageWarningDismissed(true)}
            className="shrink-0 font-bold underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {corruptNotice ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5A447] bg-[#FEF5E7] px-3.5 py-2.5 text-xs text-[#7A4B08]">
          <span>Saved game data was damaged, so a clean board was restored.</span>
          {mode === "daily" ? (
            <button
              type="button"
              onClick={handleResetCorruptedDaily}
              className="font-bold underline"
            >
              Reset saved entry
            </button>
          ) : null}
        </div>
      ) : null}

      {/* UTC Midnight New Daily Banner */}
      {mode === "daily" && newDayAvailableUtc ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#387AC1]/40 bg-[#EDF5FC] px-3.5 py-2.5 text-xs text-[#1D5694]">
          <span>
            A new Daily Challenge ({newDayAvailableUtc} UTC) is live!{" "}
            {finished ? "" : "Finish your current board or switch now."}
          </span>
          <button
            type="button"
            onClick={() => loadDailyForDate(assets, newDayAvailableUtc)}
            className="rounded-lg bg-[#387AC1] px-3 py-1.5 font-semibold text-white hover:bg-[#1D5694]"
          >
            Load Today&apos;s Puzzle
          </button>
        </div>
      ) : null}

      {/* Main Game Card */}
      <section
        aria-label="Middle Word Game board"
        className="relative overflow-hidden rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-4 shadow-xs sm:p-6"
      >
        <ConfettiBurst active={showConfetti} />

        {/* Screen-reader live region */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        {/* Status Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E1DA] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {mode === "daily" || mode === "archive" ? (
              <>
                <span className="rounded-lg bg-[#172D24] px-2.5 py-1 font-[family-name:var(--font-display)] text-xs font-bold tracking-wide text-white">
                  {mode === "archive" ? "ARCHIVE" : "DAILY"} #{String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}
                </span>
                <span className="text-xs font-medium text-[#4A6359]">{puzzle.date} UTC</span>
              </>
            ) : (
              <span className="rounded-lg bg-[#172D24] px-2.5 py-1 font-[family-name:var(--font-display)] text-xs font-bold tracking-wide text-white">
                UNLIMITED · {DIFFICULTY_CONFIGS[puzzle.difficulty].label.toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#172D24]">
            <span className="inline-flex items-center gap-1 text-[#4A6359]">
              <IconClock className="h-3.5 w-3.5" />
              <span className="tabular-nums">{formatDuration(elapsedMs)}</span>
            </span>
            <span
              className={`rounded-lg px-2.5 py-1 tabular-nums ${
                remainingGuesses <= 2 && !finished
                  ? "bg-[#FEF5E7] text-[#7A4B08]"
                  : "bg-white text-[#172D24]"
              }`}
            >
              Guesses left: <strong>{remainingGuesses}</strong>/{puzzle.maxGuesses}
            </span>
          </div>
        </div>

        {/* Boundary Track (Distinct from guess history) */}
        <div className="mt-4 space-y-2.5">
          {/* Lower Boundary (alphabetically earlier) */}
          <div className="rounded-xl border border-[#D5E1DA] bg-white px-4 py-3 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1D5694]">
              <span>Earlier Boundary (A →)</span>
            </div>
            <div className="mt-0.5 break-words font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[34px]">
              {gameState.lower}
            </div>
          </div>

          {/* Hidden Target Slot */}
          <div
            className={`rounded-xl border-2 px-4 py-3.5 text-center transition ${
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
                  <span>Hidden Word Found</span>
                </span>
              ) : gameState.status === "lost" ? (
                <span className="text-[#B42318]">Hidden Word Revealed</span>
              ) : (
                <>
                  <span className="text-[#267653]">Hidden Middle Word</span>
                  <span className="rounded-full bg-[#F3F6F4] px-2.5 py-0.5 text-[11px] font-bold text-[#4A6359] tabular-nums">
                    {remainingCandidates.toLocaleString()} {remainingCandidates === 1 ? "word" : "words"} between
                  </span>
                </>
              )}
            </div>

            <div className="mt-1 break-words font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[36px]">
              {finished ? puzzle.target : "? ? ?"}
            </div>

            {/* Active Hints Display */}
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

          {/* Upper Boundary (alphabetically later) */}
          <div className="rounded-xl border border-[#D5E1DA] bg-white px-4 py-3 text-center">
            <div className="mt-0.5 break-words font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[34px]">
              {gameState.upper}
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7A4B08]">
              <span>Later Boundary (→ Z)</span>
            </div>
          </div>
        </div>

        {/* Input Form (while active) */}
        {!finished ? (
          <form onSubmit={handleSubmit} className="mt-4" noValidate>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="guess-input" className="sr-only">
                Enter a word between {gameState.lower} and {gameState.upper}
              </label>
              <input
                ref={inputRef}
                id="guess-input"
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
                placeholder="Enter a word"
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? "guess-error" : undefined}
                className="min-h-12 w-full flex-1 rounded-xl border border-[#C2D4CA] bg-white px-4 font-medium text-[#172D24] placeholder:text-[#6B8278] focus:border-[#267653]"
              />
              <button
                type="submit"
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-[#267653] px-6 text-base font-bold text-white transition hover:bg-[#1D5D41] active:scale-[0.99] sm:w-auto"
              >
                Guess
              </button>
            </div>

            {/* Validation Error Feedback */}
            {errorMessage ? (
              <p
                id="guess-error"
                role="alert"
                className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#FEF3F2] px-3 py-2 text-sm font-medium text-[#B42318]"
              >
                <IconAlert className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            ) : null}

            {/* Action / Hint Bar */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {puzzle.maxHints > 0 ? (
                <button
                  type="button"
                  onClick={handleUseHint}
                  disabled={!canUseHint}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition ${
                    canUseHint
                      ? "border-[#E5A447] bg-[#FEF5E7] text-[#7A4B08] hover:bg-[#FDEBC8]"
                      : "cursor-not-allowed border-[#D5E1DA] bg-white/60 text-[#7A8F86]"
                  }`}
                >
                  <IconBulb className="h-4 w-4" />
                  <span>
                    {hintsLeft > 0 ? `Use Hint (${hintsLeft} left)` : "No hints left"}
                  </span>
                </button>
              ) : (
                <span className="inline-flex min-h-11 items-center rounded-xl border border-[#D5E1DA] bg-white/70 px-3 text-xs font-semibold text-[#4A6359]">
                  Hard mode: Hints disabled
                </span>
              )}

              {mode === "unlimited" ? (
                <button
                  type="button"
                  onClick={() => startFreshUnlimited(assets, difficulty)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-sm font-semibold text-[#4A6359] transition hover:border-[#172D24] hover:text-[#172D24]"
                >
                  <IconRefresh className="h-4 w-4" />
                  <span>Skip / New Word</span>
                </button>
              ) : (
                <span className="text-xs text-[#4A6359]">
                  Invalid guesses never cost a turn
                </span>
              )}
            </div>
          </form>
        ) : (
          /* Result Panel (Won / Lost) */
          <div className="mt-4 rounded-xl border border-[#D5E1DA] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  {gameState.status === "won" ? "Well done!" : "Better luck next time"}
                </h2>
                <p className="mt-0.5 text-sm text-[#4A6359]">
                  {gameState.status === "won"
                    ? `Solved in ${gameState.guesses.length}/${puzzle.maxGuesses} guesses · ${formatDuration(elapsedMs)}`
                    : `The hidden word was "${puzzle.target}".`}
                  {isAssistedGame(gameState) ? " · Assisted" : ""}
                </p>
              </div>
              {mode === "daily" ? (
                <div className="rounded-lg bg-[#F3F6F4] px-3 py-1.5 text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A6359]">
                    Next Daily (UTC)
                  </div>
                  <div className="font-[family-name:var(--font-display)] text-sm font-bold tabular-nums text-[#172D24]">
                    {formatCountdown(countdownMs)}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
              >
                {copyStatus === "copied" || copyStatus === "shared" ? (
                  <>
                    <IconCheck className="h-4 w-4" />
                    <span>{copyStatus === "shared" ? "Shared!" : "Copied Result!"}</span>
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
                onClick={handleSaveCard}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                {imageSaved ? (
                  <>
                    <IconCheck className="h-4 w-4 text-[#267653]" />
                    <span>Saved PNG</span>
                  </>
                ) : (
                  <>
                    <IconDownload className="h-4 w-4" />
                    <span>Score Card</span>
                  </>
                )}
              </button>

              {mode === "daily" || mode === "archive" ? (
                <Link
                  href="/unlimited"
                  onClick={() => trackEvent("mode_switch", { to: "unlimited", from: `${mode}_result` })}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
                >
                  <span>Play Unlimited</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => startFreshUnlimited(assets, difficulty)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
                >
                  <IconRefresh className="h-4 w-4" />
                  <span>Play again</span>
                </button>
              )}
            </div>

            {/* Clipboard Fallback Box */}
            {copyStatus === "fallback" ? (
              <div className="mt-3 rounded-xl border border-[#E5A447] bg-[#FEF5E7] p-3">
                <p className="text-xs font-semibold text-[#7A4B08]">
                  Automatic copy was blocked by your browser. Select and copy your result below:
                </p>
                <textarea
                  readOnly
                  value={shareText}
                  rows={5}
                  onFocus={(e) => e.currentTarget.select()}
                  className="mt-2 w-full rounded-lg border border-[#D5E1DA] bg-white p-2 font-mono text-xs text-[#172D24]"
                />
              </div>
            ) : null}
          </div>
        )}

        {/* Guess History (Separated from boundary display, newest first) */}
        {gameState.guesses.length > 0 ? (
          <div className="mt-5 border-t border-[#D5E1DA] pt-4">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#4A6359]">
              <span>Guess History ({gameState.guesses.length})</span>
              <span>Dictionary Distance</span>
            </div>

            <ol className="mt-2.5 space-y-2">
              {[...gameState.guesses].reverse().map((entry, revIdx) => {
                const attemptNumber = gameState.guesses.length - revIdx;
                const isExact = entry.direction === "exact";
                const isLater = entry.direction === "later";

                return (
                  <li
                    key={`${entry.word}-${attemptNumber}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EDE8] bg-white px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F3F6F4] text-xs font-bold text-[#4A6359]">
                        {attemptNumber}
                      </span>
                      <span className="break-all font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                        {entry.word}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isExact ? (
                        <span className="text-xs font-semibold tabular-nums text-[#4A6359]">
                          {entry.distance.toLocaleString()} {entry.distance === 1 ? "word" : "words"} away
                        </span>
                      ) : null}

                      {isExact ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#267653] px-2.5 py-1 text-xs font-bold text-white">
                          <IconCheck className="h-3.5 w-3.5" />
                          <span>Exact match</span>
                        </span>
                      ) : isLater ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-2.5 py-1 text-xs font-bold text-[#1D5694]">
                          <IconArrowDown className="h-3.5 w-3.5" />
                          <span>Answer is later</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-2.5 py-1 text-xs font-bold text-[#7A4B08]">
                          <IconArrowUp className="h-3.5 w-3.5" />
                          <span>Answer is earlier</span>
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}
      </section>
    </div>
  );
}
