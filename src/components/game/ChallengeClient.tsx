"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  DICTIONARY_VERSION,
  DIFFICULTY_CONFIGS,
  type Difficulty,
  type GameState,
  type Puzzle,
} from "@/lib/types";
import { loadGameAssets, type LoadedGameAssets } from "@/lib/dictionary/loader";
import {
  buildChallengeUrl,
  compareChallengeResults,
  createChallengeSeed,
  decodeChallengePayload,
  resolveChallengePuzzle,
  summarizeGameForChallenge,
  type ChallengePayload,
} from "@/lib/challenge";
import {
  applyHint,
  createInitialGameState,
  getElapsedMs,
  getNextHint,
  getRemainingGuesses,
  giveUpGame,
  isGameFinished,
  submitGuess,
} from "@/lib/game-engine";
import { copyToClipboard, downloadShareCardPng, formatDuration } from "@/lib/share";
import { useStats } from "./StatsContext";
import { ConfettiBurst } from "./ConfettiBurst";
import { ShareModal } from "./ShareModal";
import {
  IconAlert,
  IconArrowDown,
  IconArrowRight,
  IconArrowUp,
  IconBulb,
  IconCheck,
  IconClock,
  IconDownload,
  IconLink,
  IconRefresh,
  IconShare,
} from "./Icons";

export function ChallengeClient() {
  const searchParams = useSearchParams();
  const codeParam = searchParams.get("c");
  const { settings } = useStats();

  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [invalidReason, setInvalidReason] = useState<string | null>(null);
  const [payload, setPayload] = useState<ChallengePayload | null>(null);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  const [inputValue, setInputValue] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [imageSaved, setImageSaved] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const createNewChallenge = useCallback(
    (loaded: LoadedGameAssets, difficulty: Difficulty) => {
      const nextPayload: ChallengePayload = {
        v: 1,
        seed: createChallengeSeed(difficulty),
        difficulty,
        dictionaryVersion: DICTIONARY_VERSION,
      };
      const nextPuzzle = resolveChallengePuzzle(loaded, nextPayload);
      setInvalidReason(null);
      setPayload(nextPayload);
      setPuzzle(nextPuzzle);
      setGameState(createInitialGameState(nextPuzzle));
      setInputValue("");
      setErrorMessage(null);
      setCopiedLink(false);
      setConfirmGiveUp(false);
      setShareModalOpen(false);
      setImageSaved(false);
      setShowConfetti(false);
    },
    []
  );

  useEffect(() => {
    let active = true;
    loadGameAssets()
      .then((loaded) => {
        if (!active) return;
        setAssets(loaded);

        if (codeParam) {
          const decoded = decodeChallengePayload(codeParam);
          if (!decoded.ok) {
            setInvalidReason(decoded.reason);
            setPayload(null);
            setPuzzle(null);
            setGameState(null);
          } else {
            const p = resolveChallengePuzzle(loaded, decoded.payload);
            setInvalidReason(null);
            setPayload(decoded.payload);
            setPuzzle(p);
            setGameState(createInitialGameState(p));
            setConfirmGiveUp(false);
          }
        } else {
          createNewChallenge(loaded, "classic");
        }
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : "Could not load dictionary.");
      });
    return () => {
      active = false;
    };
  }, [codeParam, createNewChallenge]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!assets || !puzzle || !gameState || isGameFinished(gameState)) return;
    const result = submitGuess(gameState, puzzle, inputValue, assets.dict, Date.now());
    if (!result.validation.valid) {
      setErrorMessage(result.validation.errorMessage ?? "Invalid guess");
      inputRef.current?.focus();
      return;
    }
    setGameState(result.state);
    setInputValue("");
    setErrorMessage(null);
    setConfirmGiveUp(false);
    if (result.state.status === "won" && settings.confettiEnabled && !settings.reducedMotion) {
      setShowConfetti(true);
      window.setTimeout(() => setShowConfetti(false), 1800);
    } else if (!isGameFinished(result.state)) {
      inputRef.current?.focus();
    }
  };

  const handleUseHint = () => {
    if (!puzzle || !gameState || isGameFinished(gameState)) return;
    const { state: nextState, hint } = applyHint(gameState, puzzle);
    if (!hint) return;
    setGameState(nextState);
    inputRef.current?.focus();
  };

  const handleConfirmGiveUp = () => {
    if (!gameState || isGameFinished(gameState)) return;
    setGameState(giveUpGame(gameState, Date.now()));
    setConfirmGiveUp(false);
    setErrorMessage(null);
  };

  const getCurrentShareUrl = (): string => {
    if (!payload || !gameState) return "https://middlewordgame.win/challenge";
    const sharePayload: ChallengePayload = isGameFinished(gameState)
      ? {
          v: 1,
          seed: payload.seed,
          difficulty: payload.difficulty,
          dictionaryVersion: payload.dictionaryVersion,
          challenger: summarizeGameForChallenge(gameState),
        }
      : {
          v: 1,
          seed: payload.seed,
          difficulty: payload.difficulty,
          dictionaryVersion: payload.dictionaryVersion,
        };
    return buildChallengeUrl(sharePayload);
  };

  const handleCopyChallengeLink = async () => {
    const ok = await copyToClipboard(getCurrentShareUrl());
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    }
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

  if (!assets) {
    return (
      <div className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        <div className="flex min-h-[420px] items-center justify-center rounded-2xl bg-[#F3F6F4] p-6 text-sm text-[#4A6359]">
          Preparing Friend Challenge stage…
        </div>
      </div>
    );
  }

  // Invalid / tampered challenge link recovery (G20)
  if (invalidReason || !payload || !puzzle || !gameState) {
    return (
      <div
        role="alert"
        className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#E5A447] bg-[#FEF5E7] p-8 text-center"
      >
        <IconAlert className="mx-auto h-8 w-8 text-[#7A4B08]" />
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
          Invalid Challenge Link
        </h2>
        <p className="mt-1.5 text-sm text-[#7A4B08]">
          {invalidReason ?? "This challenge link could not be loaded."}
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => createNewChallenge(assets, "classic")}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white hover:bg-[#1D5D41]"
          >
            Create a New Challenge
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white px-6 text-sm font-bold text-[#172D24]"
          >
            Play Daily Challenge
          </Link>
        </div>
      </div>
    );
  }

  const finished = isGameFinished(gameState);
  const remainingGuesses = getRemainingGuesses(gameState, puzzle);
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
  const elapsedMs = getElapsedMs(gameState, nowMs);
  const canUseHint = !finished && getNextHint(gameState, puzzle) !== null;
  const hintsLeft = Math.max(0, puzzle.maxHints - gameState.hintsUsed);

  const playerSummary = finished ? summarizeGameForChallenge(gameState) : null;
  const comparison =
    finished && payload.challenger && playerSummary
      ? compareChallengeResults(payload.challenger, playerSummary)
      : null;
  const activeShareUrl = getCurrentShareUrl();

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      {/* Outer Editorial Stage Frame (aligned with homepage 1040px architecture) */}
      <div className="rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        {/* Stage Header Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#267653]">
            <span aria-hidden="true">✦</span>
            <span>
              Friend Challenge · {DIFFICULTY_CONFIGS[puzzle.difficulty].label}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-[#4A6359]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <IconClock className="h-3.5 w-3.5" />
              {formatDuration(elapsedMs)}
            </span>
            <span>
              {DIFFICULTY_CONFIGS[puzzle.difficulty].minCandidates}–
              {DIFFICULTY_CONFIGS[puzzle.difficulty].maxCandidates} words
            </span>
          </div>
        </div>

        {/* Incoming Challenger Banner (when opened from a friend's scored link) */}
        {payload.challenger ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#387AC1]/35 bg-[#EDF5FC] px-4 py-3 text-xs text-[#1D5694] sm:text-sm">
            <div>
              <strong>Incoming 1v1 Challenge:</strong> Your friend{" "}
              {payload.challenger.won
                ? `solved this exact word in ${payload.challenger.guesses}/${puzzle.maxGuesses} guesses (${formatDuration(payload.challenger.elapsedMs)}, ${payload.challenger.hints} hints).`
                : `could not solve this word in ${puzzle.maxGuesses} guesses.`}{" "}
              Can you beat their run?
            </div>
          </div>
        ) : null}

        {/* Inner Calm Puzzle Canvas */}
        <section
          aria-label="Friend Challenge Middle Word Game board"
          className="relative flex flex-col justify-center overflow-hidden rounded-2xl bg-[#F3F6F4] px-4 py-6 sm:min-h-[clamp(440px,calc(100vh-310px),560px)] sm:px-10 sm:py-8"
        >
          <ConfettiBurst active={showConfetti} />

          {/* Single Compact Control Row: Difficulty · Guesses · Hint · New · Copy Link */}
          <div className="mx-auto flex w-full max-w-[680px] flex-wrap items-center justify-center gap-2.5">
            {!payload.challenger ? (
              <div
                className="inline-flex rounded-xl border border-[#D5E1DA] bg-[#E9F0EC] p-0.5"
                role="group"
                aria-label="Select challenge difficulty"
              >
                {(["easy", "classic", "hard"] as Difficulty[]).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => createNewChallenge(assets, diff)}
                    className={`min-h-8 rounded-lg px-3 text-xs font-bold capitalize transition ${
                      payload.difficulty === diff
                        ? "bg-white text-[#172D24] shadow-xs"
                        : "text-[#4A6359] hover:text-[#172D24]"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            ) : null}

            <span
              className={`inline-flex min-h-9 items-center rounded-xl px-3 text-xs font-bold tabular-nums ${
                remainingGuesses <= 2 && !finished
                  ? "bg-[#FEF5E7] text-[#7A4B08]"
                  : "bg-[#E9F0EC] text-[#172D24]"
              }`}
            >
              {remainingGuesses}/{puzzle.maxGuesses} left
            </span>

            {!finished && puzzle.maxHints > 0 ? (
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
            ) : !finished ? (
              <span className="inline-flex min-h-9 items-center rounded-xl bg-white/80 px-2.5 text-xs font-semibold text-[#4A6359]">
                No hints
              </span>
            ) : null}

            <button
              type="button"
              onClick={handleCopyChallengeLink}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#267653] px-3.5 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
            >
              {copiedLink ? <IconCheck className="h-3.5 w-3.5" /> : <IconLink className="h-3.5 w-3.5" />}
              <span>
                {copiedLink
                  ? "Link Copied!"
                  : finished
                    ? "Copy Link + Score"
                    : "Copy Invite Link"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => createNewChallenge(assets, payload.difficulty)}
              aria-label="Generate new challenge"
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-[#D5E1DA] bg-white px-2.5 text-xs font-bold text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
            >
              <IconRefresh className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>

          {!payload.challenger && !finished ? (
            <p className="mx-auto mt-2.5 max-w-[640px] text-center text-xs text-[#4A6359]">
              Play first to attach your score to the link, or copy the invite link right away to
              race together—answers are never revealed in the URL.
            </p>
          ) : null}

          {/* Center Puzzle Track: Earlier → Input / Answer → Later */}
          <div className="mx-auto mt-4 w-full max-w-[640px] space-y-3">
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

            {/* Middle Slot: Inline Input or Revealed Answer */}
            {!finished ? (
              <form onSubmit={handleSubmit} noValidate>
                <label htmlFor="challenge-guess-input" className="sr-only">
                  Enter a word between {gameState.lower} and {gameState.upper}
                </label>
                <div className="relative flex items-center rounded-2xl border-2 border-[#267653] bg-white p-1.5 shadow-sm focus-within:ring-4 focus-within:ring-[#267653]/15">
                  <input
                    ref={inputRef}
                    id="challenge-guess-input"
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
                    <span>Spoiler-free seeded puzzle</span>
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
                      <span>Challenge Solved!</span>
                    </span>
                  ) : (
                    <span className="text-[#B42318]">Hidden Word Revealed</span>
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

          {/* Result & Head-to-Head Comparison Panel */}
          {finished ? (
            <div className="mx-auto mt-4 w-full max-w-[640px] space-y-4 rounded-2xl border border-[#D5E1DA] bg-white p-5">
              {comparison && payload.challenger && playerSummary ? (
                <div
                  className={`rounded-xl border p-4 ${
                    comparison.outcome === "player_won"
                      ? "border-[#267653]/35 bg-[#E8F5EE]"
                      : comparison.outcome === "challenger_won"
                        ? "border-[#E5A447]/45 bg-[#FEF5E7]"
                        : "border-[#D5E1DA] bg-[#F3F6F4]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                      {comparison.outcome === "player_won"
                        ? "You Won the 1v1 Challenge!"
                        : comparison.outcome === "challenger_won"
                          ? "Challenger Wins This Round"
                          : "It's an Exact Tie!"}
                    </h2>
                    <span className="rounded-md bg-white px-2.5 py-0.5 text-xs font-bold text-[#267653]">
                      1v1 Result
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#4A6359]">{comparison.reason}</p>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white p-3">
                      <div className="font-bold uppercase tracking-wider text-[#267653]">You</div>
                      <div className="mt-1 text-sm font-bold text-[#172D24]">
                        {playerSummary.won ? `${playerSummary.guesses}/${puzzle.maxGuesses}` : "Missed"}
                      </div>
                      <div className="mt-0.5 text-[#4A6359]">
                        {formatDuration(playerSummary.elapsedMs)} · {playerSummary.hints} hints
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3">
                      <div className="font-bold uppercase tracking-wider text-[#4A6359]">
                        Challenger
                      </div>
                      <div className="mt-1 text-sm font-bold text-[#172D24]">
                        {payload.challenger.won
                          ? `${payload.challenger.guesses}/${puzzle.maxGuesses}`
                          : "Missed"}
                      </div>
                      <div className="mt-0.5 text-[#4A6359]">
                        {formatDuration(payload.challenger.elapsedMs)} · {payload.challenger.hints}{" "}
                        hints
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                    {gameState.status === "won"
                      ? `Solved in ${gameState.guesses.length}/${puzzle.maxGuesses} guesses!`
                      : "Round finished"}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#4A6359]">
                    Share your scored link below—your friend gets the exact same board to try and
                    beat your run.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
                >
                  <IconShare className="h-4 w-4" />
                  <span>Share Challenge &amp; Card</span>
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
                  onClick={() => createNewChallenge(assets, payload.difficulty)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
                >
                  <IconRefresh className="h-4 w-4" />
                  <span>{payload.challenger ? "Rematch New Word" : "New Challenge"}</span>
                </button>
              </div>
            </div>
          ) : null}

          {/* Canvas Bottom Interior Corners: Give up & Share */}
          <div className="mx-auto mt-4 flex w-full max-w-[640px] flex-wrap items-center justify-between gap-3 text-xs font-semibold">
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
              <span className="text-[#4A6359]">1v1 round complete</span>
            )}

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="text-[#267653] underline-offset-4 transition hover:underline"
            >
              Share to WhatsApp, X &amp; more →
            </button>
          </div>

          {/* Scrollable Guess History */}
          {gameState.guesses.length > 0 ? (
            <div className="mx-auto mt-3.5 w-full max-w-[640px] border-t border-[#D5E1DA] pt-3">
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
            <button
              type="button"
              onClick={handleCopyChallengeLink}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
            >
              {copiedLink ? (
                <IconCheck className="h-4 w-4 text-[#267653]" />
              ) : (
                <IconLink className="h-4 w-4" />
              )}
              <span>{copiedLink ? "Link Copied!" : "Copy Challenge URL"}</span>
            </button>
          </div>

          <span className="text-xs text-[#4A6359]">
            Deterministic seed · No sign-up required
          </span>
        </div>
      </div>

      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        gameState={gameState}
        puzzle={puzzle}
        customShareUrl={activeShareUrl}
      />
    </div>
  );
}
