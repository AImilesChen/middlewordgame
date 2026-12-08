import { describe, expect, it } from "vitest";
import { createDictionaryIndex } from "../src/lib/dictionary";
import {
  checkTimedExpiration,
  createInitialGameState,
  startTimedGame,
  submitGuess,
} from "../src/lib/game-engine";
import { solveMiddleWord } from "../src/lib/solver";
import {
  compareChallengeResults,
  decodeChallengePayload,
  encodeChallengePayload,
} from "../src/lib/challenge";
import {
  createEmptyAllStats,
  normalizeAllStats,
  recordFinishedGameStats,
} from "../src/lib/storage";
import { buildShareText } from "../src/lib/share";
import type { AllStats, Puzzle } from "../src/lib/types";

const SAMPLE_WORDS = [
  "apple",
  "apricot",
  "april",
  "apron",
  "arcade",
  "arch",
  "arctic",
  "area",
  "arena",
  "argue",
  "arise",
  "armor",
  "army",
  "around",
  "arrow",
  "art",
  "artist",
  "ash",
  "ask",
  "asleep",
  "aspect",
  "assign",
  "assist",
  "assume",
  "atlas",
  "atom",
  "attach",
  "attack",
  "attain",
  "attend",
  "attic",
  "audio",
  "audit",
  "august",
  "aunt",
  "author",
  "auto",
  "autumn",
  "avail",
  "avenue",
  "awake",
  "award",
  "aware",
  "away",
  "awesome",
  "awful",
  "axis",
  "axle",
  "badge",
  "bagel",
  "baker",
  "balance",
  "banana",
];

const dict = createDictionaryIndex("v1", SAMPLE_WORDS);

describe("P1 Solver", () => {
  it("filters alphabetically and returns optimal midpoint", () => {
    const res = solveMiddleWord(dict, {
      lower: "apple",
      upper: "arrow",
    });
    expect(res.ok).toBe(true);
    expect(res.totalMatching).toBe(13);
    expect(res.candidates[0]).toBe("apricot");
    expect(res.candidates[res.candidates.length - 1]).toBe("around");
    expect(res.recommendedMidpoint).toBe("area");
  });

  it("supports prefix, length, and excluded-word filters", () => {
    const res = solveMiddleWord(dict, {
      lower: "apple",
      upper: "banana",
      startsWith: "ar",
      wordLength: 5,
      excludeWords: ["arena"],
    });
    expect(res.ok).toBe(true);
    expect(res.candidates).toEqual(["argue", "arise", "armor", "arrow"]);

    const withSuffix = solveMiddleWord(dict, {
      lower: "apple",
      upper: "banana",
      wordLength: 5,
      startsWith: "ar",
      endsWith: "e",
    });
    expect(withSuffix.ok).toBe(true);
    expect(withSuffix.candidates).toEqual(["argue", "arise"]);
  });

  it("rejects inverted boundaries", () => {
    const res = solveMiddleWord(dict, { lower: "banana", upper: "apple" });
    expect(res.ok).toBe(false);
    expect(res.error).toBeTruthy();
  });
});

describe("P1 Time Attack deadline enforcement (G19)", () => {
  const timedPuzzle: Puzzle = {
    id: "timed-60-test",
    dictionaryVersion: "v1",
    mode: "timed",
    difficulty: "classic",
    lower: "apple",
    upper: "banana",
    target: "atlas",
    maxGuesses: 10,
    maxHints: 2,
    timeLimitSeconds: 60,
  };

  it("expires based on absolute deadline even after backgrounding", () => {
    const initial = createInitialGameState(timedPuzzle);
    const t0 = 1_700_000_000_000;
    const playing = startTimedGame(initial, 60, t0);
    expect(playing.deadline).toBe(t0 + 60_000);

    // Still active at +59s
    expect(checkTimedExpiration(playing, t0 + 59_000).status).toBe("playing");

    // Expired at +65s (e.g., user returned from background tab)
    const afterReturn = submitGuess(playing, timedPuzzle, "atlas", dict, t0 + 65_000);
    expect(afterReturn.validation.valid).toBe(false);
    expect(afterReturn.state.status).toBe("lost");
    expect(afterReturn.state.lostReason).toBe("timeout");
    expect(afterReturn.state.finishedAt).toBe(t0 + 60_000);
  });
});

describe("P1 Friend Challenge encoding & comparison (G20)", () => {
  it("round-trips challenge payload without leaking target answer", () => {
    const token = encodeChallengePayload({
      v: 1,
      seed: "ch-c-testseed123",
      difficulty: "classic",
      dictionaryVersion: "v1",
      challenger: { won: true, guesses: 5, hints: 1, elapsedMs: 42_000 },
    });
    expect(token).not.toContain("atlas");

    const decoded = decodeChallengePayload(token);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.payload.seed).toBe("ch-c-testseed123");
      expect(decoded.payload.challenger?.guesses).toBe(5);
    }
  });

  it("rejects malformed or tampered challenge links gracefully", () => {
    expect(decodeChallengePayload("!!!invalid!!!").ok).toBe(false);
    expect(decodeChallengePayload("e30").ok).toBe(false);
  });

  it("compares results by win -> guesses -> hints -> time", () => {
    const c1 = compareChallengeResults(
      { won: true, guesses: 5, hints: 1, elapsedMs: 30_000 },
      { won: true, guesses: 5, hints: 0, elapsedMs: 50_000 }
    );
    expect(c1.outcome).toBe("player_won");

    const c2 = compareChallengeResults(
      { won: true, guesses: 4, hints: 0, elapsedMs: 30_000 },
      { won: true, guesses: 6, hints: 0, elapsedMs: 10_000 }
    );
    expect(c2.outcome).toBe("challenger_won");
  });
});

describe("P1 Archive & Timed Stats Isolation + Spoiler-Free Share", () => {
  it("archive wins never modify daily streak and timed records best time per duration", () => {
    let stats = createEmptyAllStats();

    const dailyPuzzle: Puzzle = {
      id: "daily-v1-2026-12-07",
      puzzleNumber: 10,
      date: "2026-12-07",
      dictionaryVersion: "v1",
      mode: "daily",
      difficulty: "classic",
      lower: "apple",
      upper: "banana",
      target: "atlas",
      maxGuesses: 10,
      maxHints: 2,
    };

    const dailyWin = submitGuess(
      createInitialGameState(dailyPuzzle),
      dailyPuzzle,
      "atlas",
      dict,
      1000
    ).state;
    stats = recordFinishedGameStats(stats, dailyWin, dailyPuzzle);
    expect(stats.daily.currentStreak).toBe(1);

    const archivePuzzle: Puzzle = {
      ...dailyPuzzle,
      id: "archive-v1-2026-12-01",
      date: "2026-12-01",
      mode: "archive",
    };
    const archiveWin = submitGuess(
      createInitialGameState(archivePuzzle),
      archivePuzzle,
      "atlas",
      dict,
      2000
    ).state;
    stats = recordFinishedGameStats(stats, archiveWin, archivePuzzle);

    expect(stats.archive.gamesWon).toBe(1);
    expect(stats.daily.currentStreak).toBe(1);
    expect(stats.daily.lastCompletedDateUtc).toBe("2026-12-07");

    // Timed best time by duration
    const timedPuzzle: Puzzle = {
      id: "timed-60-1",
      dictionaryVersion: "v1",
      mode: "timed",
      difficulty: "classic",
      lower: "apple",
      upper: "banana",
      target: "atlas",
      maxGuesses: 10,
      maxHints: 2,
      timeLimitSeconds: 60,
    };
    const started = startTimedGame(createInitialGameState(timedPuzzle), 60, 10_000);
    const timedWin = submitGuess(started, timedPuzzle, "atlas", dict, 28_000).state;
    stats = recordFinishedGameStats(stats, timedWin, timedPuzzle);
    expect(stats.timed.bestTimeMsByDuration?.[60]).toBe(18_000);

    const share = buildShareText(timedWin, timedPuzzle);
    expect(share).toContain("Time Attack (60s)");
    expect(share).not.toContain("atlas");
    expect(share).not.toContain("apple");
  });

  it("normalizes P0 saved stats without archive/timed buckets", () => {
    const legacy = {
      schemaVersion: 1,
      daily: createEmptyAllStats().daily,
      unlimited: createEmptyAllStats().unlimited,
    } as AllStats;
    const migrated = normalizeAllStats(legacy);
    expect(migrated.archive.gamesPlayed).toBe(0);
    expect(migrated.timed.gamesPlayed).toBe(0);
  });
});
