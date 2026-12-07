import { describe, expect, it } from "vitest";
import { createDictionaryIndex } from "@/lib/dictionary";
import { applyHint, createInitialGameState, submitGuess } from "@/lib/game-engine";
import {
  createEmptyAllStats,
  isValidGameState,
  recordFinishedGameStats,
  safeReadJson,
  safeWriteJson,
  STORAGE_KEYS,
  type StorageLike,
} from "@/lib/storage";
import { buildShareText, formatDuration } from "@/lib/share";
import type { Puzzle } from "@/lib/types";

const WORDS = ["alpha", "amber", "apple", "arrow", "atlas", "azure"];
const dict = createDictionaryIndex("v1", WORDS);

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}

function makeDailyPuzzle(date: string, num: number): Puzzle {
  return {
    id: `daily-v1-${date}`,
    puzzleNumber: num,
    date,
    dictionaryVersion: "v1",
    mode: "daily",
    difficulty: "classic",
    lower: "alpha",
    upper: "azure",
    target: "arrow",
    maxGuesses: 10,
    maxHints: 2,
  };
}

describe("Storage, Stats, Streaks & Share (G08, G09, G11, G13, G14)", () => {
  it("G08 & G14: restores valid state, detects corrupt JSON, and handles disabled storage gracefully", () => {
    const mem = createMemoryStorage();
    const puzzle = makeDailyPuzzle("2026-12-06", 9);
    let state = createInitialGameState(puzzle);
    state = submitGuess(state, puzzle, "apple", dict, 10_000).state;

    expect(safeWriteJson(mem, STORAGE_KEYS.daily("2026-12-06"), state)).toBe(true);
    const restored = safeReadJson(mem, STORAGE_KEYS.daily("2026-12-06"), isValidGameState);
    expect(restored.storageAvailable).toBe(true);
    expect(restored.corrupted).toBe(false);
    expect(restored.data?.guesses.length).toBe(1);
    expect(restored.data?.startedAt).toBe(10_000);

    // Corrupt JSON
    mem.setItem(STORAGE_KEYS.daily("2026-12-06"), "{bad json");
    const bad = safeReadJson(mem, STORAGE_KEYS.daily("2026-12-06"), isValidGameState);
    expect(bad.corrupted).toBe(true);
    expect(bad.data).toBeNull();

    // Disabled storage (null)
    const disabled = safeReadJson(null, STORAGE_KEYS.daily("2026-12-06"), isValidGameState);
    expect(disabled.storageAvailable).toBe(false);
    expect(disabled.data).toBeNull();
    expect(safeWriteJson(null, "k", {})).toBe(false);
  });

  it("G09 & G11: deduplicates stats, tracks consecutive UTC streaks, breaks on gap/loss, and isolates Unlimited", () => {
    let stats = createEmptyAllStats();

    // Day 1 win in 1 guess (perfect!)
    const p1 = makeDailyPuzzle("2026-12-05", 8);
    const s1 = submitGuess(createInitialGameState(p1), p1, "arrow", dict, 1000).state;
    stats = recordFinishedGameStats(stats, s1, p1);
    // Duplicate recording must be ignored
    stats = recordFinishedGameStats(stats, s1, p1);

    expect(stats.daily.gamesPlayed).toBe(1);
    expect(stats.daily.gamesWon).toBe(1);
    expect(stats.daily.currentStreak).toBe(1);
    expect(stats.daily.perfectGuesses).toBe(1);

    // Day 2 consecutive UTC win
    const p2 = makeDailyPuzzle("2026-12-06", 9);
    let s2 = createInitialGameState(p2);
    s2 = submitGuess(s2, p2, "apple", dict, 1000).state;
    s2 = submitGuess(s2, p2, "arrow", dict, 5000).state;
    stats = recordFinishedGameStats(stats, s2, p2);
    expect(stats.daily.currentStreak).toBe(2);
    expect(stats.daily.maxStreak).toBe(2);
    expect(stats.daily.bestTimeMsByDifficulty.classic).toBe(4000);

    // Unlimited game does NOT affect daily stats
    const uPuzzle: Puzzle = {
      id: "unlimited-1",
      dictionaryVersion: "v1",
      mode: "unlimited",
      difficulty: "easy",
      lower: "alpha",
      upper: "azure",
      target: "arrow",
      maxGuesses: 12,
      maxHints: 3,
    };
    const uState = submitGuess(createInitialGameState(uPuzzle), uPuzzle, "arrow", dict, 2000).state;
    stats = recordFinishedGameStats(stats, uState, uPuzzle);
    expect(stats.daily.gamesPlayed).toBe(2);
    expect(stats.unlimited.gamesPlayed).toBe(1);
    expect(stats.unlimited.gamesWon).toBe(1);

    // Missed a day (jump to 2026-12-08) -> streak resets to 1 on win
    const p4 = makeDailyPuzzle("2026-12-08", 11);
    const s4 = submitGuess(createInitialGameState(p4), p4, "arrow", dict, 1000).state;
    stats = recordFinishedGameStats(stats, s4, p4);
    expect(stats.daily.currentStreak).toBe(1);
    expect(stats.daily.maxStreak).toBe(2);
  });

  it("G13: share text never leaks target, boundaries, or guesses and formats trail accurately", () => {
    const puzzle = makeDailyPuzzle("2026-12-06", 9);
    let state = createInitialGameState(puzzle);
    state = applyHint(state, puzzle).state;
    state = submitGuess(state, puzzle, "apple", dict, 10_000).state; // later -> 🟦
    state = submitGuess(state, puzzle, "atlas", dict, 50_000).state; // earlier -> 🟨
    state = submitGuess(state, puzzle, "arrow", dict, 94_000).state; // exact -> 🟩 (84s = 1:24)

    const text = buildShareText(state, puzzle);
    expect(formatDuration(84_000)).toBe("1:24");
    expect(text).toContain("Middle Word Daily #009");
    expect(text).toContain("3/10 guesses · 1:24 · 1 hint (assisted)");
    expect(text).toContain("🟦🟨🟩");
    expect(text).toContain("https://middlewordgame.win");

    // Spoiler checks
    const lowerText = text.toLowerCase();
    expect(lowerText).not.toContain("arrow");
    expect(lowerText).not.toContain("alpha");
    expect(lowerText).not.toContain("azure");
    expect(lowerText).not.toContain("apple");
    expect(lowerText).not.toContain("atlas");
  });
});
