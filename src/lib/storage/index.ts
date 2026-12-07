import {
  GAME_STATE_SCHEMA_VERSION,
  type AllStats,
  type Difficulty,
  type GameState,
  type ModeStats,
  type Puzzle,
  type UserSettings,
} from "../types";
import { getElapsedMs, isAssistedGame, isGameFinished } from "../game-engine";

export const STORAGE_KEYS = {
  daily: (dateUtc: string) => `mw:v1:daily:${dateUtc}`,
  unlimited: "mw:v1:unlimited",
  unlimitedPuzzle: "mw:v1:unlimited:puzzle",
  recentUnlimitedTargets: "mw:v1:unlimited:recent",
  stats: "mw:v1:stats",
  settings: "mw:v1:settings",
} as const;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StorageReadResult<T> {
  data: T | null;
  storageAvailable: boolean;
  corrupted: boolean;
}

export function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    const testKey = "mw:v1:__probe__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createEmptyModeStats(): ModeStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    totalWinningGuesses: 0,
    bestTimeMsByDifficulty: {},
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: {},
    perfectGuesses: 0,
    assistedWins: 0,
    completedPuzzleIds: [],
  };
}

export function createEmptyAllStats(): AllStats {
  return {
    schemaVersion: GAME_STATE_SCHEMA_VERSION,
    daily: createEmptyModeStats(),
    unlimited: createEmptyModeStats(),
  };
}

export function createDefaultSettings(): UserSettings {
  return {
    schemaVersion: GAME_STATE_SCHEMA_VERSION,
    reducedMotion: false,
    confettiEnabled: true,
    lastUnlimitedDifficulty: "classic",
  };
}

function isYesterdayUtc(previousDateUtc: string | undefined, currentDateUtc: string): boolean {
  if (!previousDateUtc) return false;
  const prevMs = Date.parse(`${previousDateUtc}T00:00:00Z`);
  const currMs = Date.parse(`${currentDateUtc}T00:00:00Z`);
  if (Number.isNaN(prevMs) || Number.isNaN(currMs)) return false;
  return currMs - prevMs === 86_400_000;
}

export function recordFinishedGameStats(
  allStats: AllStats,
  state: GameState,
  puzzle: Puzzle
): AllStats {
  if (!isGameFinished(state)) return allStats;
  if (puzzle.mode !== "daily" && puzzle.mode !== "unlimited") return allStats;

  const bucketKey = puzzle.mode === "daily" ? "daily" : "unlimited";
  const prev = allStats[bucketKey];

  // Deduplicate by unique puzzle ID
  if (prev.completedPuzzleIds.includes(puzzle.id)) {
    return allStats;
  }

  const won = state.status === "won";
  const guessCount = state.guesses.length;
  const elapsedMs = getElapsedMs(state, state.finishedAt);
  const nextDist = { ...prev.guessDistribution };
  const nextBestTimes = { ...prev.bestTimeMsByDifficulty };

  let currentStreak = prev.currentStreak;
  let maxStreak = prev.maxStreak;
  let lastCompletedDateUtc = prev.lastCompletedDateUtc;

  if (won) {
    const key = String(guessCount);
    nextDist[key] = (nextDist[key] ?? 0) + 1;

    if (elapsedMs > 0) {
      const prevBest = nextBestTimes[puzzle.difficulty];
      if (prevBest === undefined || elapsedMs < prevBest) {
        nextBestTimes[puzzle.difficulty] = elapsedMs;
      }
    }

    if (puzzle.mode === "daily" && puzzle.date) {
      if (isYesterdayUtc(prev.lastCompletedDateUtc, puzzle.date)) {
        currentStreak = prev.currentStreak + 1;
      } else {
        currentStreak = 1;
      }
      maxStreak = Math.max(maxStreak, currentStreak);
      lastCompletedDateUtc = puzzle.date;
    } else if (puzzle.mode === "unlimited") {
      currentStreak = prev.currentStreak + 1;
      maxStreak = Math.max(maxStreak, currentStreak);
    }
  } else {
    currentStreak = 0;
    if (puzzle.mode === "daily" && puzzle.date) {
      lastCompletedDateUtc = puzzle.date;
    }
  }

  const nextBucket: ModeStats = {
    gamesPlayed: prev.gamesPlayed + 1,
    gamesWon: prev.gamesWon + (won ? 1 : 0),
    totalWinningGuesses: prev.totalWinningGuesses + (won ? guessCount : 0),
    bestTimeMsByDifficulty: nextBestTimes,
    currentStreak,
    maxStreak,
    lastCompletedDateUtc,
    guessDistribution: nextDist,
    perfectGuesses: prev.perfectGuesses + (won && guessCount === 1 ? 1 : 0),
    assistedWins: prev.assistedWins + (won && isAssistedGame(state) ? 1 : 0),
    completedPuzzleIds: [...prev.completedPuzzleIds, puzzle.id].slice(-500),
  };

  return {
    ...allStats,
    [bucketKey]: nextBucket,
  };
}

export function safeReadJson<T>(
  storage: StorageLike | null,
  key: string,
  validator: (value: unknown) => value is T
): StorageReadResult<T> {
  if (!storage) {
    return { data: null, storageAvailable: false, corrupted: false };
  }
  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      return { data: null, storageAvailable: true, corrupted: false };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!validator(parsed)) {
      return { data: null, storageAvailable: true, corrupted: true };
    }
    return { data: parsed, storageAvailable: true, corrupted: false };
  } catch {
    return { data: null, storageAvailable: true, corrupted: true };
  }
}

export function safeWriteJson(storage: StorageLike | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveKey(storage: StorageLike | null, key: string): void {
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

export function isValidGameState(value: unknown): value is GameState {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<GameState>;
  return (
    v.schemaVersion === GAME_STATE_SCHEMA_VERSION &&
    typeof v.puzzleId === "string" &&
    typeof v.dictionaryVersion === "string" &&
    Array.isArray(v.guesses) &&
    typeof v.lower === "string" &&
    typeof v.upper === "string" &&
    typeof v.hintsUsed === "number" &&
    Array.isArray(v.hints) &&
    (v.status === "ready" || v.status === "playing" || v.status === "won" || v.status === "lost")
  );
}

export function isValidPuzzle(value: unknown): value is Puzzle {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<Puzzle>;
  return (
    typeof v.id === "string" &&
    typeof v.dictionaryVersion === "string" &&
    typeof v.lower === "string" &&
    typeof v.upper === "string" &&
    typeof v.target === "string" &&
    typeof v.maxGuesses === "number" &&
    typeof v.maxHints === "number"
  );
}

export function isValidAllStats(value: unknown): value is AllStats {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<AllStats>;
  return (
    v.schemaVersion === GAME_STATE_SCHEMA_VERSION &&
    Boolean(v.daily) &&
    typeof v.daily?.gamesPlayed === "number" &&
    Boolean(v.unlimited) &&
    typeof v.unlimited?.gamesPlayed === "number"
  );
}

export function isValidSettings(value: unknown): value is UserSettings {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<UserSettings>;
  const validDiff: Difficulty[] = ["easy", "classic", "hard"];
  return (
    v.schemaVersion === GAME_STATE_SCHEMA_VERSION &&
    typeof v.reducedMotion === "boolean" &&
    typeof v.confettiEnabled === "boolean" &&
    typeof v.lastUnlimitedDifficulty === "string" &&
    validDiff.includes(v.lastUnlimitedDifficulty)
  );
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function clearAllSavedData(storage: StorageLike | null): void {
  if (!storage) return;
  try {
    if (typeof window !== "undefined" && storage === window.localStorage) {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith("mw:v1:")) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        window.localStorage.removeItem(k);
      }
      return;
    }
    safeRemoveKey(storage, STORAGE_KEYS.stats);
    safeRemoveKey(storage, STORAGE_KEYS.settings);
    safeRemoveKey(storage, STORAGE_KEYS.unlimited);
    safeRemoveKey(storage, STORAGE_KEYS.unlimitedPuzzle);
    safeRemoveKey(storage, STORAGE_KEYS.recentUnlimitedTargets);
  } catch {
    // Ignore errors when storage is unavailable
  }
}
