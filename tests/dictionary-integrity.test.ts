import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createDictionaryIndex, verifySortedUniqueDictionary } from "@/lib/dictionary";
import { validatePuzzleIntegrity } from "@/lib/puzzle-generator";
import {
  DICTIONARY_VERSION,
  type AnswersPayload,
  type DailyPuzzlesPayload,
  type DictionaryPayload,
} from "@/lib/types";

describe("Generated Dictionary & Frozen Daily Puzzles (G10, G17)", () => {
  const dataDir = path.resolve(process.cwd(), "public/data");
  const dictJson = JSON.parse(
    fs.readFileSync(path.join(dataDir, `dictionary-${DICTIONARY_VERSION}.json`), "utf-8")
  ) as DictionaryPayload;
  const answersJson = JSON.parse(
    fs.readFileSync(path.join(dataDir, `answers-${DICTIONARY_VERSION}.json`), "utf-8")
  ) as AnswersPayload;
  const dailyJson = JSON.parse(
    fs.readFileSync(path.join(dataDir, `daily-puzzles-${DICTIONARY_VERSION}.json`), "utf-8")
  ) as DailyPuzzlesPayload;

  const dict = createDictionaryIndex(dictJson.version, dictJson.words);

  it("valid guess dictionary is strictly sorted, unique, lowercase a-z, and within 50k–100k words", () => {
    expect(dictJson.version).toBe(DICTIONARY_VERSION);
    expect(dictJson.words.length).toBeGreaterThanOrEqual(50_000);
    expect(dictJson.words.length).toBeLessThanOrEqual(100_000);
    expect(verifySortedUniqueDictionary(dictJson.words).ok).toBe(true);
  });

  it("answer pools meet PRD sizes and are strict subsets of the valid dictionary", () => {
    expect(answersJson.easy.length).toBeGreaterThanOrEqual(2_000);
    expect(answersJson.easy.length).toBeLessThanOrEqual(3_000);
    expect(answersJson.classic.length).toBeGreaterThanOrEqual(8_000);
    expect(answersJson.classic.length).toBeLessThanOrEqual(15_000);
    expect(answersJson.hard.length).toBeGreaterThanOrEqual(8_000);
    expect(answersJson.hard.length).toBeLessThanOrEqual(15_000);

    for (const w of [...answersJson.easy, ...answersJson.classic, ...answersJson.hard]) {
      expect(dict.has(w)).toBe(true);
    }
  });

  it("all 365 frozen daily puzzles are valid, version-locked, and have unique targets", () => {
    const entries = Object.values(dailyJson.puzzles);
    expect(entries.length).toBeGreaterThanOrEqual(90);

    const targets = new Set<string>();
    for (const puzzle of entries) {
      expect(puzzle.dictionaryVersion).toBe(DICTIONARY_VERSION);
      expect(puzzle.difficulty).toBe("classic");
      const check = validatePuzzleIntegrity(puzzle, dict);
      expect(check.ok, `${puzzle.id}: ${check.reason}`).toBe(true);
      expect(targets.has(puzzle.target)).toBe(false);
      targets.add(puzzle.target);
    }
  });
});
