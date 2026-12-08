import { describe, expect, it } from "vitest";
import { createDictionaryIndex } from "@/lib/dictionary";
import {
  applyHint,
  createInitialGameState,
  getElapsedMs,
  getRemainingGuesses,
  isAssistedGame,
  submitGuess,
  validateGuess,
} from "@/lib/game-engine";
import type { Puzzle } from "@/lib/types";

const MINI_WORDS = [
  "alpha",
  "amber",
  "anchor",
  "angle",
  "apple",
  "apron",
  "arrow",
  "aspen",
  "atlas",
  "attic",
  "audio",
  "azure",
];

const dict = createDictionaryIndex("v1", MINI_WORDS);

function makePuzzle(overrides: Partial<Puzzle> = {}): Puzzle {
  return {
    id: "test-puzzle-1",
    dictionaryVersion: "v1",
    mode: "daily",
    difficulty: "classic",
    lower: "alpha",
    upper: "azure",
    target: "arrow", // index 6; lower=0, upper=11 -> 10 candidates
    maxGuesses: 10,
    maxHints: 2,
    date: "2026-12-06",
    puzzleNumber: 9,
    ...overrides,
  };
}

describe("Game Engine (G01–G07, G12)", () => {
  it("G01: valid guess earlier than target deducts 1 guess, updates lower boundary, and computes exact index distance", () => {
    const puzzle = makePuzzle();
    const initial = createInitialGameState(puzzle);
    const res = submitGuess(initial, puzzle, "apple", dict, 1000);

    expect(res.validation.valid).toBe(true);
    expect(res.entry?.word).toBe("apple");
    expect(res.entry?.direction).toBe("later"); // apple (4) < arrow (6) -> answer is later
    expect(res.entry?.distance).toBe(2);
    expect(res.state.lower).toBe("apple");
    expect(res.state.upper).toBe("azure");
    expect(getRemainingGuesses(res.state, puzzle)).toBe(9);
    expect(res.state.startedAt).toBe(1000);
    expect(res.state.status).toBe("playing");
  });

  it("G02: valid guess later than target deducts 1 guess and updates upper boundary", () => {
    const puzzle = makePuzzle();
    const initial = createInitialGameState(puzzle);
    const res = submitGuess(initial, puzzle, "atlas", dict, 2000);

    expect(res.validation.valid).toBe(true);
    expect(res.entry?.direction).toBe("earlier"); // atlas (8) > arrow (6) -> answer is earlier
    expect(res.entry?.distance).toBe(2);
    expect(res.state.lower).toBe("alpha");
    expect(res.state.upper).toBe("atlas");
    expect(getRemainingGuesses(res.state, puzzle)).toBe(9);
  });

  it("G03: normalizes uppercase and surrounding whitespace", () => {
    const puzzle = makePuzzle();
    const initial = createInitialGameState(puzzle);
    const res = submitGuess(initial, puzzle, "  ApPlE \t ", dict, 1000);

    expect(res.validation.valid).toBe(true);
    expect(res.entry?.word).toBe("apple");
    expect(res.state.lower).toBe("apple");
  });

  it("G04: rejects empty, non-dictionary, duplicate, boundary, and out-of-bounds guesses without deducting attempts", () => {
    const puzzle = makePuzzle();
    let state = createInitialGameState(puzzle);

    // Empty
    let r = submitGuess(state, puzzle, "   ", dict, 1000);
    expect(r.validation.valid).toBe(false);
    expect(r.validation.errorCode).toBe("empty");
    expect(r.state.guesses.length).toBe(0);
    expect(r.state.startedAt).toBeUndefined();

    // Non-dictionary
    r = submitGuess(state, puzzle, "zzzzzz", dict, 1000);
    expect(r.validation.valid).toBe(false);
    expect(r.validation.errorCode).toBe("not_in_dictionary");
    expect(r.state.guesses.length).toBe(0);

    // Boundary itself
    r = submitGuess(state, puzzle, "alpha", dict, 1000);
    expect(r.validation.valid).toBe(false);
    expect(r.validation.errorCode).toBe("is_boundary");
    expect(r.state.guesses.length).toBe(0);

    // Narrow lower to apple
    r = submitGuess(state, puzzle, "apple", dict, 1000);
    expect(r.validation.valid).toBe(true);
    state = r.state;

    // Duplicate
    const dup = submitGuess(state, puzzle, "apple", dict, 1500);
    expect(dup.validation.valid).toBe(false);
    expect(dup.validation.errorCode).toBe("already_guessed");
    expect(dup.state.guesses.length).toBe(1);

    // Out of bounds (amber < apple)
    const oob = submitGuess(state, puzzle, "amber", dict, 1600);
    expect(oob.validation.valid).toBe(false);
    expect(oob.validation.errorCode).toBe("out_of_bounds");
    expect(oob.validation.errorMessage).toContain("alphabetically before APPLE");
    expect(oob.state.guesses.length).toBe(1);
  });

  it("G05: winning on the final guess counts as won and locks further guesses", () => {
    const puzzle = makePuzzle({ maxGuesses: 2 });
    let state = createInitialGameState(puzzle);

    state = submitGuess(state, puzzle, "apple", dict, 1000).state;
    expect(state.status).toBe("playing");

    const winRes = submitGuess(state, puzzle, "arrow", dict, 5000);
    expect(winRes.state.status).toBe("won");
    expect(winRes.entry?.distance).toBe(0);
    expect(winRes.entry?.direction).toBe("exact");
    expect(getElapsedMs(winRes.state, 99999)).toBe(4000);

    // Further guesses are rejected
    const afterWin = submitGuess(winRes.state, puzzle, "aspen", dict, 6000);
    expect(afterWin.validation.valid).toBe(false);
    expect(afterWin.validation.errorCode).toBe("game_finished");
    expect(afterWin.state.guesses.length).toBe(2);
  });

  it("G06: running out of guesses marks status as lost and prevents further submissions", () => {
    const puzzle = makePuzzle({ maxGuesses: 2 });
    let state = createInitialGameState(puzzle);

    state = submitGuess(state, puzzle, "apple", dict, 1000).state;
    state = submitGuess(state, puzzle, "atlas", dict, 3000).state;

    expect(state.status).toBe("lost");
    expect(state.finishedAt).toBe(3000);
    expect(getRemainingGuesses(state, puzzle)).toBe(0);

    const extra = validateGuess(state, "arrow", dict);
    expect(extra.valid).toBe(false);
    expect(extra.errorCode).toBe("game_finished");
  });

  it("G12: hints do not deduct guesses, cap at maxHints, mark game assisted, and are disabled on Hard", () => {
    const classicPuzzle = makePuzzle({ maxHints: 2 });
    let state = createInitialGameState(classicPuzzle);

    const h1 = applyHint(state, classicPuzzle);
    expect(h1.hint).not.toBeNull();
    expect(h1.state.hintsUsed).toBe(1);
    expect(h1.state.guesses.length).toBe(0);
    expect(isAssistedGame(h1.state)).toBe(true);

    const h2 = applyHint(h1.state, classicPuzzle);
    expect(h2.hint).not.toBeNull();
    expect(h2.state.hintsUsed).toBe(2);

    // Exhausted
    const h3 = applyHint(h2.state, classicPuzzle);
    expect(h3.hint).toBeNull();
    expect(h3.state.hintsUsed).toBe(2);

    // Hard mode has 0 hints
    const hardPuzzle = makePuzzle({ difficulty: "hard", maxHints: 0 });
    const hardState = createInitialGameState(hardPuzzle);
    const hardHint = applyHint(hardState, hardPuzzle);
    expect(hardHint.hint).toBeNull();
    expect(hardHint.state.hintsUsed).toBe(0);
  });
});
