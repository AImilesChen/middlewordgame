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
  giveUpGame,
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
  copyToClipboard,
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
  IconArrowRight,
  IconArrowUp,
  IconBulb,
  IconChart,
  IconCheck,
  IconClock,
  IconDownload,
  IconHeart,
  IconMaximize,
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

const LIKED_STORAGE_KEY = "mw:v1:liked";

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
  const [barShareNotice, setBarShareNotice] = useState<string | null>(null);
  const [imageSaved, setImageSaved] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  const [likesCount, setLikesCount] = useState<number | null>(null);
  const [hasLiked, setHasLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const submitLockRef = useRef(false);

  // Fetch live Likes count & fullscreen capability
  useEffect(() => {
    setFullscreenSupported(typeof document !== "undefined" && Boolean(document.fullscreenEnabled));

    const storage = getBrowserStorage();
    if (storage?.getItem(LIKED_STORAGE_KEY) === "1") {
      setHasLiked(true);
    }

    let active = true;
    fetch("/api/likes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: number } | null) => {
        if (active && typeof data?.count === "number") {
          setLikesCount(data.count);
        }
      })
      .catch(() => {
        // Silent fallback if offline
      });

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      active = false;
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, []);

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
      setConfirmGiveUp(false);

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
      setConfirmGiveUp(false);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lockedDifficulty, archiveDateUtc]);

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
      setConfirmGiveUp(false);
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

  const handleConfirmGiveUp = () => {
    if (!puzzle || !gameState || isGameFinished(gameState)) return;
    const nextState = giveUpGame(gameState, Date.now());
    setGameState(nextState);
    setConfirmGiveUp(false);
    setErrorMessage(null);
    persistState(puzzle, nextState);
    recordGameFinished(nextState, puzzle);
    onGameFinished?.();
    setLiveAnnouncement(`Game ended. The hidden word was ${puzzle.target}.`);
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

  const handleShareResult = async () => {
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

  const handleBarShare = async () => {
    if (gameState && puzzle && isGameFinished(gameState)) {
      await handleShareResult();
      setBarShareNotice("Result copied");
      window.setTimeout(() => setBarShareNotice(null), 2500);
      return;
    }
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "https://middlewordgame.win/";
    const ok = await copyToClipboard(shareUrl);
    setBarShareNotice(ok ? "Link copied" : "Copy the URL from your address bar");
    window.setTimeout(() => setBarShareNotice(null), 2500);
  };

  const handleToggleLike = async () => {
    if (likeBusy) return;
    const nextLiked = !hasLiked;
    setLikeBusy(true);
    setHasLiked(nextLiked);
    setLikesCount((prev) => {
      const base = prev ?? 0;
      return nextLiked ? base + 1 : Math.max(0, base - 1);
    });

    const storage = getBrowserStorage();
    if (storage) {
      if (nextLiked) storage.setItem(LIKED_STORAGE_KEY, "1");
      else storage.removeItem(LIKED_STORAGE_KEY);
    }

    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: nextLiked ? "like" : "unlike" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === "number") {
          setLikesCount(data.count);
        }
      }
    } catch {
      // Keep optimistic state locally
    } finally {
      setLikeBusy(false);
    }
  };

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
      <div className="mx-auto w-full max-w-[920px] rounded-3xl border border-[#D5E1DA] bg-white p-4 shadow-xs sm:p-6">
        <div className="rounded-2xl bg-[#F3F6F4] p-6 sm:p-10">
          <div className="mx-auto max-w-[540px] space-y-4">
            <div className="h-20 animate-pulse rounded-2xl bg-white" />
            <div className="h-16 animate-pulse rounded-2xl bg-white" />
            <div className="h-20 animate-pulse rounded-2xl bg-white" />
          </div>
          <p className="mt-5 text-center text-sm text-[#4A6359]">Loading English dictionary…</p>
        </div>
      </div>
    );
  }

  // Error state
  if (loadStatus === "error" || !assets || !puzzle || !gameState) {
    return (
      <div
        role="alert"
        className="mx-auto w-full max-w-[680px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center"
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
  const initialCandidates = Math.max(1, assets.dict.countBetween(puzzle.lower, puzzle.upper));
  const narrowedPct = finished
    ? 100
    : Math.min(96, Math.max(12, Math.round((1 - remainingCandidates / initialCandidates) * 100) + 18));
  const elapsedMs = getElapsedMs(gameState, nowMs);
  const hintsLeft = Math.max(0, puzzle.maxHints - gameState.hintsUsed);
  const canUseHint = !finished && getNextHint(gameState, puzzle) !== null;
  const shareText = finished ? buildShareText(gameState, puzzle) : "";
  const activeStatsBucket =
    mode === "daily" ? stats.daily : mode === "archive" ? stats.archive : stats.unlimited;

  return (
    <div
      ref={stageRef}
      className={`mx-auto w-full ${
        isFullscreen ? "flex min-h-screen flex-col justify-center bg-white p-4 sm:p-8" : "max-w-[920px]"
      }`}
    >
      {/* Outer Editorial Stage Frame */}
      <div className="rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        {/* Stage Header Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#267653]">
            <span aria-hidden="true">✦</span>
            <span>
              {mode === "daily"
                ? `The Daily Word Hunt · #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`
                : mode === "archive"
                  ? `Archive Puzzle · #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`
                  : `Unlimited Word Hunt · ${DIFFICULTY_CONFIGS[puzzle.difficulty].label}`}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-[#4A6359]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <IconClock className="h-3.5 w-3.5" />
              {formatDuration(elapsedMs)}
            </span>
            <span>
              {mode === "daily" || mode === "archive"
                ? `${puzzle.date} UTC`
                : `${DIFFICULTY_CONFIGS[puzzle.difficulty].minCandidates}–${DIFFICULTY_CONFIGS[puzzle.difficulty].maxCandidates} words`}
            </span>
          </div>
        </div>

        {/* Notices */}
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

        {/* Inner Calm Puzzle Canvas */}
        <section
          aria-label="Middle Word Game board"
          className="relative overflow-hidden rounded-2xl bg-[#F3F6F4] px-4 py-6 sm:px-8 sm:py-8"
        >
          <ConfettiBurst active={showConfetti} />

          {/* Screen-reader live region */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </div>

          {/* Top Centered Controls Strip (Mode / Difficulty + Guesses Left + Streak + Hint) */}
          <div className="mx-auto flex max-w-[560px] flex-wrap items-center justify-center gap-2">
            {mode !== "archive" ? (
              <div
                className="inline-flex rounded-xl border border-[#D5E1DA] bg-[#E9F0EC] p-1"
                role="navigation"
                aria-label="Game mode switch"
              >
                <Link
                  href="/"
                  onClick={() => trackEvent("mode_switch", { to: "daily" })}
                  className={`inline-flex min-h-9 items-center rounded-lg px-3.5 text-xs font-bold transition sm:text-sm ${
                    mode === "daily"
                      ? "bg-white text-[#172D24] shadow-xs"
                      : "text-[#4A6359] hover:text-[#172D24]"
                  }`}
                >
                  Daily
                </Link>
                <Link
                  href="/unlimited"
                  onClick={() => trackEvent("mode_switch", { to: "unlimited" })}
                  className={`inline-flex min-h-9 items-center rounded-lg px-3.5 text-xs font-bold transition sm:text-sm ${
                    mode === "unlimited"
                      ? "bg-white text-[#172D24] shadow-xs"
                      : "text-[#4A6359] hover:text-[#172D24]"
                  }`}
                >
                  Unlimited
                </Link>
              </div>
            ) : null}

            {/* Unlimited Difficulty Segmented Switch */}
            {mode === "unlimited" && !lockedDifficulty ? (
              <div
                className="inline-flex rounded-xl border border-[#D5E1DA] bg-[#E9F0EC] p-1"
                role="group"
                aria-label="Select difficulty"
              >
                {(["easy", "classic", "hard"] as const).map((diff) => {
                  const cfg = DIFFICULTY_CONFIGS[diff];
                  const isActive = difficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => handleSelectDifficulty(diff)}
                      aria-pressed={isActive}
                      className={`min-h-9 rounded-lg px-3 text-xs font-bold transition sm:text-sm ${
                        isActive
                          ? "bg-[#172D24] text-white shadow-xs"
                          : "text-[#4A6359] hover:text-[#172D24]"
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <span
              className={`inline-flex min-h-10 items-center rounded-xl px-3.5 text-xs font-bold tabular-nums sm:text-sm ${
                remainingGuesses <= 2 && !finished
                  ? "bg-[#FEF5E7] text-[#7A4B08]"
                  : "bg-[#E9F0EC] text-[#172D24]"
              }`}
            >
              Guesses left: {remainingGuesses}/{puzzle.maxGuesses}
            </span>
          </div>

          {/* Second Compact Row: Streak · Hint · New Word */}
          <div className="mx-auto mt-2.5 flex max-w-[560px] flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => openStatsModal(mode)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#E8F5EE] px-3 text-xs font-bold text-[#267653] transition hover:bg-[#267653] hover:text-white"
            >
              <IconChart className="h-3.5 w-3.5" />
              <span>
                {activeStatsBucket.gamesWon} solved · {activeStatsBucket.currentStreak} streak
              </span>
            </button>

            {!finished && puzzle.maxHints > 0 ? (
              <button
                type="button"
                onClick={handleUseHint}
                disabled={!canUseHint}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                  canUseHint
                    ? "border-[#E5A447] bg-[#FEF5E7] text-[#7A4B08] hover:bg-[#FDEBC8]"
                    : "cursor-not-allowed border-[#D5E1DA] bg-white/60 text-[#7A8F86]"
                }`}
              >
                <IconBulb className="h-3.5 w-3.5" />
                <span>{hintsLeft > 0 ? `Use Hint (${hintsLeft} left)` : "No hints left"}</span>
              </button>
            ) : !finished ? (
              <span className="inline-flex min-h-9 items-center rounded-xl bg-white/80 px-3 text-xs font-semibold text-[#4A6359]">
                Hard mode: No hints
              </span>
            ) : null}

            {mode === "unlimited" ? (
              <button
                type="button"
                onClick={() => startFreshUnlimited(assets, difficulty)}
                aria-label="New puzzle"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
              >
                <IconRefresh className="h-3.5 w-3.5" />
                <span>New Word</span>
              </button>
            ) : null}
          </div>

          {/* Abandon Confirmation Banner when switching difficulty mid-game */}
          {pendingDifficulty ? (
            <div
              role="alertdialog"
              aria-labelledby="abandon-title"
              className="mx-auto mt-4 max-w-[540px] rounded-xl border border-[#E5A447] bg-[#FEF5E7] p-4"
            >
              <p id="abandon-title" className="text-sm font-semibold text-[#7A4B08]">
                Switch to {DIFFICULTY_CONFIGS[pendingDifficulty].label} and abandon your current
                game?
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

          {/* =====================================================
              CENTERPUZZLE TRACK: EARLIER → [INPUT IN MIDDLE] → LATER
             ===================================================== */}
          <div className="mx-auto mt-7 max-w-[540px] space-y-3.5">
            {/* Earlier Boundary Card */}
            <div className="overflow-hidden rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <div className="h-1.5 w-full bg-[#E9F0EC]">
                <div
                  className="h-full rounded-r-full bg-[#387AC1] transition-all duration-300"
                  style={{ width: `${narrowedPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <div className="break-words font-[family-name:var(--font-display)] text-[26px] font-bold uppercase leading-tight tracking-tight text-[#172D24] sm:text-[32px]">
                    {gameState.lower}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="inline-block rounded-md bg-[#EDF5FC] px-2.5 py-1 text-[11px] font-bold text-[#1D5694]">
                    alphabetically before
                  </span>
                </div>
              </div>
            </div>

            {/* MIDDLE SLOT: Live Input while playing, or Revealed Answer when finished */}
            {!finished ? (
              <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="guess-input" className="sr-only">
                  Enter a word between {gameState.lower} and {gameState.upper}
                </label>
                <div className="relative flex items-center rounded-2xl border-2 border-[#267653] bg-white p-1.5 shadow-sm focus-within:ring-4 focus-within:ring-[#267653]/15">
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
                    placeholder="Guess the middle word"
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={errorMessage ? "guess-error" : undefined}
                    className="min-h-13 w-full flex-1 bg-transparent px-4 text-lg font-semibold text-[#172D24] placeholder:font-normal placeholder:text-[#6B8278] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Submit guess"
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41] active:scale-[0.98]"
                  >
                    <span>Guess</span>
                    <IconArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Live Candidate Count + Active Hints */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#4A6359]">
                  <span className="font-semibold tabular-nums">
                    {remainingCandidates.toLocaleString()}{" "}
                    {remainingCandidates === 1 ? "word" : "words"} between boundaries
                  </span>
                  <span>Invalid guesses never cost a turn</span>
                </div>

                {gameState.hints.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                    {gameState.hints.map((h) => (
                      <span
                        key={h.kind}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5A447] bg-[#FEF5E7] px-3 py-1 text-xs font-bold text-[#7A4B08]"
                      >
                        <IconBulb className="h-3.5 w-3.5" />
                        <span>{h.value}</span>
                      </span>
                    ))}
                  </div>
                ) : null}

                {errorMessage ? (
                  <p
                    id="guess-error"
                    role="alert"
                    className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-[#FEF3F2] px-3.5 py-2.5 text-sm font-semibold text-[#B42318]"
                  >
                    <IconAlert className="h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </p>
                ) : null}
              </form>
            ) : (
              /* Revealed Answer Card right in the middle slot */
              <div
                className={`rounded-2xl border-2 px-5 py-4 text-center shadow-xs ${
                  gameState.status === "won"
                    ? "border-[#267653] bg-[#E8F5EE]"
                    : "border-[#B42318]/40 bg-[#FEF3F2]"
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider">
                  {gameState.status === "won" ? (
                    <span className="inline-flex items-center gap-1 text-[#267653]">
                      <IconCheck className="h-4 w-4" />
                      <span>Hidden Word Found!</span>
                    </span>
                  ) : (
                    <span className="text-[#B42318]">Hidden Word Revealed</span>
                  )}
                </div>
                <div className="mt-1 break-words font-[family-name:var(--font-display)] text-[32px] font-bold uppercase tracking-tight text-[#172D24] sm:text-[38px]">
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
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <div className="break-words font-[family-name:var(--font-display)] text-[26px] font-bold uppercase leading-tight tracking-tight text-[#172D24] sm:text-[32px]">
                    {gameState.upper}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="inline-block rounded-md bg-[#FEF5E7] px-2.5 py-1 text-[11px] font-bold text-[#7A4B08]">
                    alphabetically after
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Result Actions Panel (when finished) */}
          {finished ? (
            <div className="mx-auto mt-5 max-w-[540px] rounded-2xl border border-[#D5E1DA] bg-white p-5">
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
                  <div className="rounded-xl bg-[#F3F6F4] px-3 py-1.5 text-right">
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
                  onClick={handleShareResult}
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
          ) : null}

          {/* Subtle Round Caption */}
          <p className="mx-auto mt-6 max-w-[460px] text-center text-xs leading-relaxed text-[#4A6359]">
            {mode === "daily"
              ? `Today's round · ${puzzle.date} · the same board for every player worldwide until 00:00 UTC.`
              : mode === "archive"
                ? `Archive round · ${puzzle.date} UTC · saved separately without changing your Daily streak.`
                : `Unlimited ${DIFFICULTY_CONFIGS[puzzle.difficulty].label} round · avoids your last 50 played words.`}
          </p>

          {/* Guess History (Newest First) */}
          {gameState.guesses.length > 0 ? (
            <div className="mx-auto mt-6 max-w-[540px] border-t border-[#D5E1DA] pt-4">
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
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EDE8] bg-white px-4 py-2.5"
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

          {/* Canvas Bottom Interior Corners: Give up & Challenge a friend */}
          <div className="mx-auto mt-7 flex max-w-[540px] flex-wrap items-center justify-between gap-3 pt-2 text-xs font-semibold">
            {!finished ? (
              !confirmGiveUp ? (
                <button
                  type="button"
                  onClick={() => setConfirmGiveUp(true)}
                  className="text-[#4A6359] underline-offset-4 transition hover:text-[#B42318] hover:underline"
                >
                  Give up
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[#B42318]">Reveal answer?</span>
                  <button
                    type="button"
                    onClick={handleConfirmGiveUp}
                    className="rounded-lg bg-[#B42318] px-2.5 py-1 font-bold text-white hover:bg-[#912018]"
                  >
                    Yes, reveal
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmGiveUp(false)}
                    className="rounded-lg border border-[#D5E1DA] bg-white px-2.5 py-1 text-[#172D24]"
                  >
                    Cancel
                  </button>
                </div>
              )
            ) : (
              <span className="text-[#4A6359]">Round finished</span>
            )}

            <Link
              href="/challenge"
              className="text-[#4A6359] underline-offset-4 transition hover:text-[#267653] hover:underline"
            >
              Challenge a friend →
            </Link>
          </div>
        </section>

        {/* Bottom Utility Bar: Like · Share · Fullscreen */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={likeBusy}
              aria-pressed={hasLiked}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition sm:text-sm ${
                hasLiked
                  ? "border-[#267653] bg-[#E8F5EE] text-[#267653]"
                  : "border-[#D5E1DA] bg-white text-[#172D24] hover:border-[#267653]"
              }`}
            >
              <IconHeart className={`h-4 w-4 ${hasLiked ? "fill-current" : ""}`} />
              <span>Like</span>
              {likesCount !== null ? (
                <span className="tabular-nums text-[#4A6359]">{likesCount}</span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={handleBarShare}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#172D24] transition hover:border-[#267653] sm:text-sm"
            >
              <IconShare className="h-4 w-4" />
              <span>Share</span>
            </button>

            {fullscreenSupported ? (
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-bold text-[#172D24] transition hover:border-[#267653] sm:text-sm"
              >
                <IconMaximize className="h-4 w-4" />
                <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
              </button>
            ) : null}

            {barShareNotice ? (
              <span className="text-xs font-semibold text-[#267653]">{barShareNotice}</span>
            ) : null}
          </div>

          <span className="text-xs text-[#4A6359]">
            79,576 English words · independent alphabetical word hunt
          </span>
        </div>
      </div>
    </div>
  );
}
