import {
  GAME_STATE_SCHEMA_VERSION,
  type GameState,
  type GuessDirection,
  type GuessEntry,
  type HintEntry,
  type HintKind,
  type Puzzle,
  type ValidationResult,
} from "../types";
import { normalizeWord, type DictionaryIndex } from "../dictionary";

export function createInitialGameState(puzzle: Puzzle): GameState {
  return {
    schemaVersion: GAME_STATE_SCHEMA_VERSION,
    puzzleId: puzzle.id,
    dictionaryVersion: puzzle.dictionaryVersion,
    mode: puzzle.mode,
    difficulty: puzzle.difficulty,
    date: puzzle.date,
    guesses: [],
    lower: puzzle.lower,
    upper: puzzle.upper,
    hintsUsed: 0,
    hints: [],
    status: "ready",
  };
}

export function isGameFinished(state: GameState): boolean {
  return state.status === "won" || state.status === "lost";
}

export function getRemainingGuesses(state: GameState, puzzle: Puzzle): number {
  return Math.max(0, puzzle.maxGuesses - state.guesses.length);
}

export function getElapsedMs(state: GameState, nowMs: number = Date.now()): number {
  if (!state.startedAt) return 0;
  const end = state.finishedAt ?? nowMs;
  return Math.max(0, end - state.startedAt);
}

export function isAssistedGame(state: GameState): boolean {
  return state.hintsUsed > 0;
}

export function giveUpGame(
  state: GameState,
  nowMs: number = Date.now()
): GameState {
  if (isGameFinished(state)) return state;
  return {
    ...state,
    status: "lost",
    lostReason: "guesses",
    startedAt: state.startedAt ?? nowMs,
    finishedAt: nowMs,
  };
}

export function startTimedGame(
  state: GameState,
  durationSeconds: number,
  nowMs: number = Date.now()
): GameState {
  if (state.status !== "ready") return state;
  return {
    ...state,
    status: "playing",
    startedAt: nowMs,
    deadline: nowMs + durationSeconds * 1000,
  };
}

export function checkTimedExpiration(
  state: GameState,
  nowMs: number = Date.now()
): GameState {
  if (isGameFinished(state)) return state;
  if (state.deadline === undefined) return state;
  if (nowMs < state.deadline) return state;
  return {
    ...state,
    status: "lost",
    lostReason: "timeout",
    finishedAt: state.deadline,
  };
}

export function getRemainingTimeMs(
  state: GameState,
  nowMs: number = Date.now()
): number | null {
  if (state.deadline === undefined) return null;
  if (isGameFinished(state)) {
    const end = state.finishedAt ?? nowMs;
    return Math.max(0, state.deadline - end);
  }
  return Math.max(0, state.deadline - nowMs);
}

export function validateGuess(
  state: GameState,
  rawInput: string,
  dict: DictionaryIndex
): ValidationResult {
  const normalized = normalizeWord(rawInput);

  if (isGameFinished(state)) {
    return {
      valid: false,
      normalized,
      errorCode: "game_finished",
      errorMessage: "This game has already ended.",
    };
  }

  if (!normalized) {
    return {
      valid: false,
      normalized,
      errorCode: "empty",
      errorMessage: "Enter a word",
    };
  }

  if (!/^[a-z]+$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      errorCode: "invalid_format",
      errorMessage: "Word not in dictionary",
    };
  }

  const guessIdx = dict.indexOf(normalized);
  if (guessIdx === -1) {
    return {
      valid: false,
      normalized,
      errorCode: "not_in_dictionary",
      errorMessage: "Word not in dictionary",
    };
  }

  if (state.guesses.some((g) => g.word === normalized)) {
    return {
      valid: false,
      normalized,
      errorCode: "already_guessed",
      errorMessage: "Already guessed",
    };
  }

  const lowerLabel = state.lower.toUpperCase();
  const upperLabel = state.upper.toUpperCase();

  if (normalized === state.lower || normalized === state.upper) {
    return {
      valid: false,
      normalized,
      errorCode: "is_boundary",
      errorMessage: `"${normalized}" is already a boundary — enter a word alphabetically between ${lowerLabel} and ${upperLabel}.`,
    };
  }

  const lowerIdx = dict.indexOf(state.lower);
  const upperIdx = dict.indexOf(state.upper);
  if (lowerIdx === -1 || upperIdx === -1 || guessIdx <= lowerIdx || guessIdx >= upperIdx) {
    const sideMessage =
      lowerIdx !== -1 && guessIdx < lowerIdx
        ? `"${normalized}" comes alphabetically before ${lowerLabel} — try a word between ${lowerLabel} and ${upperLabel}.`
        : upperIdx !== -1 && guessIdx > upperIdx
          ? `"${normalized}" comes alphabetically after ${upperLabel} — try a word between ${lowerLabel} and ${upperLabel}.`
          : `Choose a word alphabetically between ${lowerLabel} and ${upperLabel}.`;

    return {
      valid: false,
      normalized,
      errorCode: "out_of_bounds",
      errorMessage: sideMessage,
    };
  }

  return {
    valid: true,
    normalized,
  };
}

export interface SubmitGuessResult {
  state: GameState;
  validation: ValidationResult;
  entry?: GuessEntry;
}

export function submitGuess(
  state: GameState,
  puzzle: Puzzle,
  rawInput: string,
  dict: DictionaryIndex,
  nowMs: number = Date.now()
): SubmitGuessResult {
  // Enforce timed deadline before validating any guess (G19)
  const expiredState = checkTimedExpiration(state, nowMs);
  if (expiredState !== state) {
    return {
      state: expiredState,
      validation: {
        valid: false,
        normalized: normalizeWord(rawInput),
        errorCode: "game_finished",
        errorMessage: "Time is up! This timed round has ended.",
      },
    };
  }

  const validation = validateGuess(state, rawInput, dict);
  if (!validation.valid) {
    return { state, validation };
  }

  const guess = validation.normalized;
  const guessIdx = dict.indexOf(guess);
  const targetIdx = dict.indexOf(puzzle.target);

  if (targetIdx === -1) {
    throw new Error(`Target word "${puzzle.target}" not found in dictionary ${dict.version}`);
  }

  const delta = guessIdx - targetIdx;
  const distance = Math.abs(delta);

  let direction: GuessDirection;
  let nextLower = state.lower;
  let nextUpper = state.upper;
  let nextStatus = state.status;
  let finishedAt = state.finishedAt;

  if (delta === 0) {
    direction = "exact";
    nextStatus = "won";
    finishedAt = nowMs;
  } else if (delta < 0) {
    // Guess is alphabetically earlier than target -> answer is later
    direction = "later";
    nextLower = guess;
    nextStatus = "playing";
  } else {
    // Guess is alphabetically later than target -> answer is earlier
    direction = "earlier";
    nextUpper = guess;
    nextStatus = "playing";
  }

  const remainingAfter = delta === 0 ? 0 : dict.countBetween(nextLower, nextUpper);
  const entry: GuessEntry = {
    word: guess,
    distance,
    direction,
    remainingAfter,
    timestamp: nowMs,
  };

  const nextGuesses = [...state.guesses, entry];
  let lostReason = state.lostReason;

  if (nextStatus !== "won" && nextGuesses.length >= puzzle.maxGuesses) {
    nextStatus = "lost";
    lostReason = "guesses";
    finishedAt = nowMs;
  }

  const nextState: GameState = {
    ...state,
    guesses: nextGuesses,
    lower: nextLower,
    upper: nextUpper,
    startedAt: state.startedAt ?? nowMs,
    finishedAt,
    status: nextStatus,
    lostReason,
  };

  return {
    state: nextState,
    validation,
    entry,
  };
}

export function getNextHint(state: GameState, puzzle: Puzzle): HintEntry | null {
  if (isGameFinished(state)) return null;
  if (puzzle.maxHints <= 0 || state.hintsUsed >= puzzle.maxHints) return null;

  const target = puzzle.target;
  const usedKinds = new Set<HintKind>(state.hints.map((h) => h.kind));

  const candidates: Array<{ kind: HintKind; available: boolean; entry: HintEntry }> = [
    {
      kind: "first_letter",
      available: !usedKinds.has("first_letter") && state.lower[0] !== state.upper[0],
      entry: {
        kind: "first_letter",
        label: "First letter",
        value: `Starts with "${target[0].toUpperCase()}"`,
      },
    },
    {
      kind: "word_length",
      available: !usedKinds.has("word_length"),
      entry: {
        kind: "word_length",
        label: "Word length",
        value: `${target.length} letters`,
      },
    },
    {
      kind: "first_two_letters",
      available:
        !usedKinds.has("first_two_letters") &&
        target.length >= 4 &&
        state.lower.slice(0, 2) !== state.upper.slice(0, 2),
      entry: {
        kind: "first_two_letters",
        label: "Opening letters",
        value: `Starts with "${target.slice(0, 2).toUpperCase()}..."`,
      },
    },
  ];

  for (const c of candidates) {
    if (c.available) return c.entry;
  }

  // Fallback if first letter was already narrowed down by player's guesses
  if (!usedKinds.has("first_letter")) {
    return {
      kind: "first_letter",
      label: "Ending letter",
      value: `Ends with "${target[target.length - 1].toUpperCase()}"`,
    };
  }
  if (!usedKinds.has("first_two_letters") && target.length >= 4) {
    return {
      kind: "first_two_letters",
      label: "Ending letter",
      value: `Ends with "${target[target.length - 1].toUpperCase()}"`,
    };
  }

  return null;
}

export function applyHint(
  state: GameState,
  puzzle: Puzzle
): { state: GameState; hint: HintEntry | null } {
  const hint = getNextHint(state, puzzle);
  if (!hint) {
    return { state, hint: null };
  }

  return {
    hint,
    state: {
      ...state,
      hintsUsed: state.hintsUsed + 1,
      hints: [...state.hints, hint],
    },
  };
}
