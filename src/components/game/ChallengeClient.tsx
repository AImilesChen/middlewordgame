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
  isGameFinished,
  submitGuess,
} from "@/lib/game-engine";
import { copyToClipboard, formatDuration } from "@/lib/share";
import { useStats } from "./StatsContext";
import { ConfettiBurst } from "./ConfettiBurst";
import {
  IconAlert,
  IconArrowDown,
  IconArrowUp,
  IconBulb,
  IconCheck,
  IconClock,
  IconLink,
  IconRefresh,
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

  const handleCopyChallengeLink = async () => {
    if (!payload || !gameState) return;
    const sharePayload: ChallengePayload = isGameFinished(gameState)
      ? { ...payload, challenger: summarizeGameForChallenge(gameState) }
      : { v: 1, seed: payload.seed, difficulty: payload.difficulty, dictionaryVersion: payload.dictionaryVersion };
    const url = buildChallengeUrl(sharePayload);
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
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

  if (!assets) {
    return (
      <div className="mx-auto max-w-[580px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
        Loading Friend Challenge…
      </div>
    );
  }

  // Invalid / tampered challenge link recovery (G20)
  if (invalidReason || !payload || !puzzle || !gameState) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-[580px] rounded-2xl border border-[#E5A447] bg-[#FEF5E7] p-6 text-center"
      >
        <IconAlert className="mx-auto h-8 w-8 text-[#7A4B08]" />
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
          Invalid Challenge Link
        </h2>
        <p className="mt-1.5 text-sm text-[#7A4B08]">
          {invalidReason ?? "This challenge link could not be loaded."}
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => createNewChallenge(assets, "classic")}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-5 text-sm font-bold text-white"
          >
            Create a New Challenge
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white px-5 text-sm font-bold text-[#172D24]"
          >
            Play Daily Challenge
          </Link>
        </div>
      </div>
    );
  }

  const finished = isGameFinished(gameState);
  const remainingGuesses = getRemainingGuesses(gameState, puzzle);
  const remainingCandidates = finished
    ? 0
    : assets.dict.countBetween(gameState.lower, gameState.upper);
  const elapsedMs = getElapsedMs(gameState, nowMs);
  const canUseHint = !finished && getNextHint(gameState, puzzle) !== null;
  const hintsLeft = Math.max(0, puzzle.maxHints - gameState.hintsUsed);

  const playerSummary = finished ? summarizeGameForChallenge(gameState) : null;
  const comparison =
    finished && payload.challenger && playerSummary
      ? compareChallengeResults(payload.challenger, playerSummary)
      : null;

  return (
    <div className="mx-auto max-w-[580px]">
      {/* Incoming Challenger Banner */}
      {payload.challenger ? (
        <div className="mb-3 rounded-xl border border-[#387AC1]/40 bg-[#EDF5FC] px-4 py-3 text-xs text-[#1D5694]">
          <strong>Incoming Challenge ({DIFFICULTY_CONFIGS[payload.difficulty].label}):</strong>{" "}
          Your friend{" "}
          {payload.challenger.won
            ? `solved this exact word in ${payload.challenger.guesses}/${puzzle.maxGuesses} guesses (${formatDuration(payload.challenger.elapsedMs)}, ${payload.challenger.hints} hints).`
            : `could not solve this word in ${puzzle.maxGuesses} guesses.`}{" "}
          Can you beat their run?
        </div>
      ) : (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D5E1DA] bg-white p-2.5">
          <div className="flex gap-1.5">
            {(["easy", "classic", "hard"] as Difficulty[]).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => createNewChallenge(assets, diff)}
                className={`min-h-10 rounded-lg px-3 text-xs font-bold capitalize transition ${
                  payload.difficulty === diff
                    ? "bg-[#172D24] text-white"
                    : "bg-[#F3F6F4] text-[#4A6359] hover:text-[#172D24]"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopyChallengeLink}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#267653] px-3 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
          >
            {copiedLink ? <IconCheck className="h-3.5 w-3.5" /> : <IconLink className="h-3.5 w-3.5" />}
            <span>{copiedLink ? "Link Copied!" : "Copy Invite Link"}</span>
          </button>
        </div>
      )}

      {/* Board */}
      <section className="relative overflow-hidden rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-4 shadow-xs sm:p-6">
        <ConfettiBurst active={showConfetti} />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E1DA] pb-3">
          <span className="rounded-lg bg-[#172D24] px-2.5 py-1 font-[family-name:var(--font-display)] text-xs font-bold tracking-wide text-white">
            CHALLENGE · {DIFFICULTY_CONFIGS[puzzle.difficulty].label.toUpperCase()}
          </span>
          <div className="flex items-center gap-3 text-xs font-semibold text-[#172D24]">
            <span className="inline-flex items-center gap-1 text-[#4A6359]">
              <IconClock className="h-3.5 w-3.5" />
              <span className="tabular-nums">{formatDuration(elapsedMs)}</span>
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1 tabular-nums">
              Guesses left: <strong>{remainingGuesses}</strong>/{puzzle.maxGuesses}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          <div className="rounded-xl border border-[#D5E1DA] bg-white px-4 py-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D5694]">
              Earlier Boundary (A →)
            </div>
            <div className="mt-0.5 break-words font-[family-name:var(--font-display)] text-[28px] font-bold text-[#172D24] sm:text-[34px]">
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
            <div className="text-xs font-semibold text-[#267653]">
              {finished
                ? gameState.status === "won"
                  ? "Challenge Solved!"
                  : "Hidden Word Revealed"
                : `${remainingCandidates.toLocaleString()} words between`}
            </div>
            <div className="mt-1 break-words font-[family-name:var(--font-display)] text-[30px] font-bold text-[#172D24] sm:text-[36px]">
              {finished ? puzzle.target : "? ? ?"}
            </div>
            {gameState.hints.length > 0 ? (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {gameState.hints.map((h) => (
                  <span
                    key={h.kind}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5A447] bg-[#FEF5E7] px-2.5 py-1 text-xs font-semibold text-[#7A4B08]"
                  >
                    <IconBulb className="h-3.5 w-3.5" />
                    {h.value}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-[#D5E1DA] bg-white px-4 py-3 text-center">
            <div className="break-words font-[family-name:var(--font-display)] text-[28px] font-bold text-[#172D24] sm:text-[34px]">
              {gameState.upper}
            </div>
            <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#7A4B08]">
              Later Boundary (→ Z)
            </div>
          </div>
        </div>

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
                placeholder="Enter a word"
                className="min-h-12 w-full flex-1 rounded-xl border border-[#C2D4CA] bg-white px-4 font-medium text-[#172D24]"
              />
              <button
                type="submit"
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-[#267653] px-6 text-base font-bold text-white hover:bg-[#1D5D41]"
              >
                Guess
              </button>
            </div>
            {errorMessage ? (
              <p role="alert" className="mt-2 rounded-lg bg-[#FEF3F2] px-3 py-2 text-sm text-[#B42318]">
                {errorMessage}
              </p>
            ) : null}
            <div className="mt-3 flex items-center justify-between gap-2">
              {puzzle.maxHints > 0 ? (
                <button
                  type="button"
                  onClick={handleUseHint}
                  disabled={!canUseHint}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E5A447] bg-[#FEF5E7] px-3 text-xs font-semibold text-[#7A4B08] disabled:opacity-50"
                >
                  <IconBulb className="h-4 w-4" />
                  <span>{hintsLeft > 0 ? `Hint (${hintsLeft} left)` : "No hints left"}</span>
                </button>
              ) : (
                <span className="text-xs text-[#4A6359]">Hard challenge: no hints</span>
              )}
              <span className="text-xs text-[#4A6359]">Link never reveals the answer</span>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4 rounded-xl border border-[#D5E1DA] bg-white p-4 sm:p-5">
            {/* Head-to-Head Comparison */}
            {comparison && payload.challenger && playerSummary ? (
              <div className="rounded-xl border border-[#267653]/30 bg-[#E8F5EE] p-4">
                <div className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  {comparison.outcome === "player_won"
                    ? "You Won the Challenge!"
                    : comparison.outcome === "challenger_won"
                      ? "Challenger Wins This Round"
                      : "It's a Tie!"}
                </div>
                <p className="mt-0.5 text-sm text-[#4A6359]">{comparison.reason}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-white p-2.5">
                    <div className="font-bold text-[#4A6359]">You</div>
                    <div className="mt-1 font-semibold text-[#172D24]">
                      {playerSummary.won ? `${playerSummary.guesses}/${puzzle.maxGuesses}` : "Missed"} ·{" "}
                      {formatDuration(playerSummary.elapsedMs)} · {playerSummary.hints} hints
                    </div>
                  </div>
                  <div className="rounded-lg bg-white p-2.5">
                    <div className="font-bold text-[#4A6359]">Challenger</div>
                    <div className="mt-1 font-semibold text-[#172D24]">
                      {payload.challenger.won
                        ? `${payload.challenger.guesses}/${puzzle.maxGuesses}`
                        : "Missed"}{" "}
                      · {formatDuration(payload.challenger.elapsedMs)} · {payload.challenger.hints}{" "}
                      hints
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-[#4A6359]">
                  Client-side comparison for friendly play.
                </p>
              </div>
            ) : null}

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyChallengeLink}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white hover:bg-[#1D5D41]"
              >
                {copiedLink ? <IconCheck className="h-4 w-4" /> : <IconLink className="h-4 w-4" />}
                <span>{copiedLink ? "Challenge Link Copied!" : "Copy Challenge Link With Your Score"}</span>
              </button>
              <button
                type="button"
                onClick={() => createNewChallenge(assets, payload.difficulty)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24]"
              >
                <IconRefresh className="h-4 w-4" />
                <span>New Challenge</span>
              </button>
            </div>
          </div>
        )}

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
                      <span className="text-[#4A6359] tabular-nums">{entry.distance} away</span>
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
      </section>
    </div>
  );
}
