import { DIFFICULTY_CONFIGS, type GameState, type Puzzle } from "../types";
import { getElapsedMs, isAssistedGame } from "../game-engine";

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Generates spoiler-free share text without leaking target, boundaries, or guessed words.
 * Trail mapping:
 * - later (guess was earlier, answer is later): 🟦
 * - earlier (guess was later, answer is earlier): 🟨
 * - exact (correct guess): 🟩
 */
export function buildShareText(
  state: GameState,
  puzzle: Puzzle,
  siteUrl: string = "https://middlewordgame.win"
): string {
  const won = state.status === "won";
  const guessFraction = won ? `${state.guesses.length}/${puzzle.maxGuesses}` : `X/${puzzle.maxGuesses}`;
  const elapsed = formatDuration(getElapsedMs(state, state.finishedAt));
  const hintLabel =
    state.hintsUsed === 1 ? "1 hint" : `${state.hintsUsed} hints`;
  const assistedTag = isAssistedGame(state) ? " (assisted)" : "";

  const header =
    puzzle.mode === "daily"
      ? `Middle Word Daily #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`
      : `Middle Word Unlimited (${DIFFICULTY_CONFIGS[puzzle.difficulty].label})`;

  const trail = state.guesses
    .map((g) => {
      if (g.direction === "exact") return "🟩";
      if (g.direction === "later") return "🟦";
      return "🟨";
    })
    .join("");

  return [
    header,
    `${guessFraction} guesses · ${elapsed} · ${hintLabel}${assistedTag}`,
    trail || "⬜",
    "Can you beat my score?",
    siteUrl,
  ].join("\n");
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
