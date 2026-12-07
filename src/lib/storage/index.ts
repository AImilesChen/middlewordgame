import {
  GAME_STATE_SCHEMA_VERSION,
  type AllStats,
  type Difficulty,
  type GameState,
  type GameStatus,
  type ModeStats,
  type Puzzle,
  type StatsBucketKey,
  type ThemePreference,
  type UserSettings,
} from "../types";
import { getElapsedMs, isAssistedGame, isGameFinished } from "../game-engine";

export const STORAGE_KEYS = {
  daily: (dateUtc: string) => `mw:v1:daily:${dateUtc}`,
  archive: (dateUtc: string) => `mw:v1:archive:${dateUtc}`,
  unlimited: "mw:v1:unlimited",
  unlimitedPuzzle: "mw:v1:unlimited:puzzle",
  unlimitedByDifficulty: (diff: Difficulty) => `mw:v1:unlimited:${diff}`,
  unlimitedPuzzleByDifficulty: (diff: Difficulty) => `mw:v1:unlimited:${diff}:puzzle`,
  timed: "mw:v1:timed",
  timedPuzzle: "mw:v1:timed:puzzle",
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
    bestTimeMsByDuration: {},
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
    archive: createEmptyModeStats(),
    timed: createEmptyModeStats(),
  };
}

export function createDefaultSettings(): UserSettings {
  return {
    schemaVersion: GAME_STATE_SCHEMA_VERSION,
    theme: "light",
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
  if (
    puzzle.mode !== "daily" &&
    puzzle.mode !== "unlimited" &&
    puzzle.mode !== "archive" &&
    puzzle.mode !== "timed"
  ) {
    return allStats;
  }

  const bucketKey: StatsBucketKey = puzzle.mode;
  const prev = allStats[bucketKey] ?? createEmptyModeStats();

  // Deduplicate by unique puzzle ID
  if (prev.completedPuzzleIds.includes(puzzle.id)) {
    return allStats;
  }

  const won = state.status === "won";
  const guessCount = state.guesses.length;
  const elapsedMs = getElapsedMs(state, state.finishedAt);
  const nextDist = { ...prev.guessDistribution };
  const nextBestTimes = { ...prev.bestTimeMsByDifficulty };
  const nextBestByDuration = { ...(prev.bestTimeMsByDuration ?? {}) };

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

      if (puzzle.mode === "timed" && puzzle.timeLimitSeconds) {
        const prevDurBest = nextBestByDuration[puzzle.timeLimitSeconds];
        if (prevDurBest === undefined || elapsedMs < prevDurBest) {
          nextBestByDuration[puzzle.timeLimitSeconds] = elapsedMs;
        }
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
    } else if (puzzle.mode === "unlimited" || puzzle.mode === "timed") {
      currentStreak = prev.currentStreak + 1;
      maxStreak = Math.max(maxStreak, currentStreak);
    }
    // Archive wins intentionally do NOT modify Daily streak
  } else {
    if (puzzle.mode !== "archive") {
      currentStreak = 0;
    }
    if (puzzle.mode === "daily" && puzzle.date) {
      lastCompletedDateUtc = puzzle.date;
    }
  }

  const nextBucket: ModeStats = {
    gamesPlayed: prev.gamesPlayed + 1,
    gamesWon: prev.gamesWon + (won ? 1 : 0),
    totalWinningGuesses: prev.totalWinningGuesses + (won ? guessCount : 0),
    bestTimeMsByDifficulty: nextBestTimes,
    bestTimeMsByDuration: nextBestByDuration,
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

export function normalizeAllStats(value: AllStats): AllStats {
  return {
    schemaVersion: GAME_STATE_SCHEMA_VERSION,
    daily: { ...createEmptyModeStats(), ...value.daily },
    unlimited: { ...createEmptyModeStats(), ...value.unlimited },
    archive: { ...createEmptyModeStats(), ...(value.archive ?? {}) },
    timed: { ...createEmptyModeStats(), ...(value.timed ?? {}) },
  };
}

export function isValidSettings(value: unknown): value is UserSettings {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<UserSettings>;
  const validDiff: Difficulty[] = ["easy", "classic", "hard"];
  const validTheme: ThemePreference[] = ["light", "dark"];
  return (
    v.schemaVersion === GAME_STATE_SCHEMA_VERSION &&
    typeof v.reducedMotion === "boolean" &&
    typeof v.confettiEnabled === "boolean" &&
    typeof v.lastUnlimitedDifficulty === "string" &&
    validDiff.includes(v.lastUnlimitedDifficulty) &&
    (v.theme === undefined || validTheme.includes(v.theme))
  );
}

export function normalizeSettings(value: UserSettings): UserSettings {
  return {
    ...createDefaultSettings(),
    ...value,
    theme: value.theme === "dark" ? "dark" : "light",
  };
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export interface ArchiveStatusSummary {
  status: GameStatus | "unplayed";
  guesses: number;
  source?: "daily" | "archive";
}

export function readDateCompletionStatus(
  storage: StorageLike | null,
  dateUtc: string
): ArchiveStatusSummary {
  if (!storage) return { status: "unplayed", guesses: 0 };

  const dailySaved = safeReadJson(storage, STORAGE_KEYS.daily(dateUtc), isValidGameState);
  if (dailySaved.data && dailySaved.data.guesses.length > 0) {
    return {
      status: dailySaved.data.status,
      guesses: dailySaved.data.guesses.length,
      source: "daily",
    };
  }

  const archiveSaved = safeReadJson(storage, STORAGE_KEYS.archive(dateUtc), isValidGameState);
  if (archiveSaved.data && archiveSaved.data.guesses.length > 0) {
    return {
      status: archiveSaved.data.status,
      guesses: archiveSaved.data.guesses.length,
      source: "archive",
    };
  }

  return { status: "unplayed", guesses: 0 };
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
    safeRemoveKey(storage, STORAGE_KEYS.timed);
    safeRemoveKey(storage, STORAGE_KEYS.timedPuzzle);
    safeRemoveKey(storage, STORAGE_KEYS.recentUnlimitedTargets);
  } catch {
    // Ignore errors when storage is unavailable
  }
}
