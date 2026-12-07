export const DICTIONARY_VERSION = "v1" as const;
export const GAME_STATE_SCHEMA_VERSION = 1 as const;
export const DAILY_EPOCH_UTC = "2026-11-28" as const;

export type GameMode = "daily" | "unlimited" | "archive" | "timed" | "challenge";
export type Difficulty = "easy" | "classic" | "hard";
export type GameStatus = "ready" | "playing" | "won" | "lost";
export type GuessDirection = "earlier" | "later" | "exact";
export type ThemePreference = "light" | "dark";
export type TimedDurationSec = 60 | 120 | 180;
export type StatsBucketKey = "daily" | "unlimited" | "archive" | "timed";

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  minCandidates: number;
  maxCandidates: number;
  maxGuesses: number;
  maxHints: number;
  poolDescription: string;
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: "easy",
    label: "Easy",
    minCandidates: 30,
    maxCandidates: 80,
    maxGuesses: 12,
    maxHints: 3,
    poolDescription: "Foundational everyday vocabulary",
  },
  classic: {
    id: "classic",
    label: "Classic",
    minCandidates: 100,
    maxCandidates: 300,
    maxGuesses: 10,
    maxHints: 2,
    poolDescription: "Common everyday English words",
  },
  hard: {
    id: "hard",
    label: "Hard",
    minCandidates: 500,
    maxCandidates: 1500,
    maxGuesses: 10,
    maxHints: 0,
    poolDescription: "Wider range, advanced vocabulary, no hints",
  },
};

export interface Puzzle {
  id: string;
  puzzleNumber?: number;
  date?: string; // YYYY-MM-DD in UTC for daily puzzles
  dictionaryVersion: string;
  mode: GameMode;
  difficulty: Difficulty;
  lower: string;
  upper: string;
  target: string;
  maxGuesses: number;
  maxHints: number;
  timeLimitSeconds?: TimedDurationSec;
}

export interface GuessEntry {
  word: string;
  distance: number;
  direction: GuessDirection;
  remainingAfter: number;
  timestamp: number;
}

export type HintKind = "first_letter" | "word_length" | "first_two_letters";

export interface HintEntry {
  kind: HintKind;
  label: string;
  value: string;
}

export interface GameState {
  schemaVersion: number;
  puzzleId: string;
  dictionaryVersion: string;
  mode: GameMode;
  difficulty: Difficulty;
  date?: string;
  guesses: GuessEntry[];
  lower: string;
  upper: string;
  hintsUsed: number;
  hints: HintEntry[];
  startedAt?: number;
  deadline?: number;
  finishedAt?: number;
  status: GameStatus;
  lostReason?: "guesses" | "timeout";
}

export type ValidationErrorCode =
  | "empty"
  | "invalid_format"
  | "not_in_dictionary"
  | "already_guessed"
  | "is_boundary"
  | "out_of_bounds"
  | "game_finished";

export interface ValidationResult {
  valid: boolean;
  normalized: string;
  errorCode?: ValidationErrorCode;
  errorMessage?: string;
}

export interface ModeStats {
  gamesPlayed: number;
  gamesWon: number;
  totalWinningGuesses: number;
  bestTimeMsByDifficulty: Partial<Record<Difficulty, number>>;
  bestTimeMsByDuration?: Partial<Record<TimedDurationSec, number>>;
  currentStreak: number;
  maxStreak: number;
  lastCompletedDateUtc?: string; // YYYY-MM-DD (daily mode only)
  guessDistribution: Record<string, number>; // "1".."12"
  perfectGuesses: number; // won in 1 guess
  assistedWins: number;
  completedPuzzleIds: string[];
}

export interface AllStats {
  schemaVersion: number;
  daily: ModeStats;
  unlimited: ModeStats;
  archive: ModeStats;
  timed: ModeStats;
}

export interface UserSettings {
  schemaVersion: number;
  theme: ThemePreference;
  reducedMotion: boolean;
  confettiEnabled: boolean;
  lastUnlimitedDifficulty: Difficulty;
}

export interface DictionaryPayload {
  version: string;
  generatedAt: string;
  source: string;
  count: number;
  words: string[];
}

export interface AnswersPayload {
  version: string;
  easy: string[];
  classic: string[];
  hard: string[];
  boundaries: string[];
}

export interface DailyPuzzlesPayload {
  version: string;
  epochUtc: string;
  puzzles: Record<string, Puzzle>;
}
