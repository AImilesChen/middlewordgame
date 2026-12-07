import {
  DAILY_EPOCH_UTC,
  DIFFICULTY_CONFIGS,
  type AnswersPayload,
  type Difficulty,
  type GameMode,
  type Puzzle,
} from "../types";
import type { DictionaryIndex } from "../dictionary";

/** FNV-1a 32-bit string hash for deterministic PRNG seeding */
export function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG returning numbers in [0, 1) */
export function createRng(seed: string | number): () => number {
  let a = typeof seed === "string" ? hashSeed(seed) : seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getUtcDateString(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDailyPuzzleNumber(dateUtc: string, epochUtc: string = DAILY_EPOCH_UTC): number {
  const targetMs = Date.parse(`${dateUtc}T00:00:00Z`);
  const epochMs = Date.parse(`${epochUtc}T00:00:00Z`);
  if (Number.isNaN(targetMs) || Number.isNaN(epochMs)) return 1;
  const diffDays = Math.floor((targetMs - epochMs) / 86_400_000);
  return Math.max(1, diffDays + 1);
}

export function getMsUntilNextUtcMidnight(now: Date = new Date()): number {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, nextMidnight - now.getTime());
}

export interface GeneratePuzzleOptions {
  dict: DictionaryIndex;
  answers: AnswersPayload;
  difficulty: Difficulty;
  mode: GameMode;
  seed: string;
  id: string;
  date?: string;
  puzzleNumber?: number;
  excludeTargets?: ReadonlySet<string>;
}

function findNearestBoundaryIndex(
  dict: DictionaryIndex,
  boundarySet: ReadonlySet<string>,
  idealIdx: number,
  minIdx: number,
  maxIdx: number
): number {
  const clampedIdeal = Math.max(minIdx, Math.min(maxIdx, idealIdx));
  const maxRadius = Math.max(clampedIdeal - minIdx, maxIdx - clampedIdeal);
  for (let offset = 0; offset <= maxRadius; offset++) {
    const right = clampedIdeal + offset;
    if (right <= maxIdx) {
      const w = dict.wordAt(right);
      if (w && boundarySet.has(w)) return right;
    }
    if (offset > 0) {
      const left = clampedIdeal - offset;
      if (left >= minIdx) {
        const w = dict.wordAt(left);
        if (w && boundarySet.has(w)) return left;
      }
    }
  }
  return -1;
}

export function validatePuzzleIntegrity(
  puzzle: Puzzle,
  dict: DictionaryIndex
): { ok: boolean; reason?: string; candidateCount?: number } {
  const cfg = DIFFICULTY_CONFIGS[puzzle.difficulty];
  const lIdx = dict.indexOf(puzzle.lower);
  const tIdx = dict.indexOf(puzzle.target);
  const uIdx = dict.indexOf(puzzle.upper);

  if (lIdx === -1) return { ok: false, reason: `Lower boundary not in dictionary: ${puzzle.lower}` };
  if (tIdx === -1) return { ok: false, reason: `Target not in dictionary: ${puzzle.target}` };
  if (uIdx === -1) return { ok: false, reason: `Upper boundary not in dictionary: ${puzzle.upper}` };
  if (!(lIdx < tIdx && tIdx < uIdx)) {
    return { ok: false, reason: `Invalid index ordering: ${lIdx} < ${tIdx} < ${uIdx}` };
  }
  if (puzzle.lower === puzzle.target || puzzle.upper === puzzle.target) {
    return { ok: false, reason: "Target equals a boundary." };
  }

  const candidateCount = uIdx - lIdx - 1;
  if (candidateCount < cfg.minCandidates || candidateCount > cfg.maxCandidates) {
    return {
      ok: false,
      reason: `Candidate count ${candidateCount} outside [${cfg.minCandidates}, ${cfg.maxCandidates}]`,
      candidateCount,
    };
  }

  return { ok: true, candidateCount };
}

export function generatePuzzle(options: GeneratePuzzleOptions): Puzzle {
  const { dict, answers, difficulty, mode, seed, id, date, puzzleNumber, excludeTargets } = options;
  const cfg = DIFFICULTY_CONFIGS[difficulty];
  const rng = createRng(seed);
  const pool = answers[difficulty];
  const boundarySet = new Set(answers.boundaries);

  if (!pool || pool.length === 0) {
    throw new Error(`Answer pool for difficulty "${difficulty}" is empty.`);
  }

  const maxAttempts = 250;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const target = pool[Math.floor(rng() * pool.length)];
    if (excludeTargets && excludeTargets.has(target)) continue;

    const tIdx = dict.indexOf(target);
    if (tIdx === -1) continue;

    // Pick total candidate count within [minCandidates, maxCandidates]
    const spanCandidates =
      cfg.minCandidates + Math.floor(rng() * (cfg.maxCandidates - cfg.minCandidates + 1));
    const totalSpan = spanCandidates + 1; // upperIdx - lowerIdx

    // Target should have reasonable guessing space on both sides (20%..80%)
    // Avoid trivial dead-center bias by sampling across [0.20, 0.80]
    let ratio = 0.2 + rng() * 0.6;
    if (Math.abs(ratio - 0.5) < 0.04) {
      ratio = ratio < 0.5 ? ratio - 0.06 : ratio + 0.06;
    }

    const leftIdeal = tIdx - Math.round(totalSpan * ratio);
    const rightIdeal = leftIdeal + totalSpan;

    if (leftIdeal < 0 || rightIdeal >= dict.size) continue;

    const minSideGap = Math.max(5, Math.floor(totalSpan * 0.15));
    const lowerMin = Math.max(0, tIdx - (cfg.maxCandidates + 1 - minSideGap));
    const lowerMax = tIdx - minSideGap;
    if (lowerMax < lowerMin) continue;

    const lowerIdx = findNearestBoundaryIndex(dict, boundarySet, leftIdeal, lowerMin, lowerMax);
    if (lowerIdx === -1) continue;

    const upperMin = Math.max(tIdx + minSideGap, lowerIdx + cfg.minCandidates + 1);
    const upperMax = Math.min(dict.size - 1, lowerIdx + cfg.maxCandidates + 1);
    if (upperMax < upperMin) continue;

    const upperIdx = findNearestBoundaryIndex(dict, boundarySet, rightIdeal, upperMin, upperMax);
    if (upperIdx === -1) continue;

    const lower = dict.wordAt(lowerIdx)!;
    const upper = dict.wordAt(upperIdx)!;
    const candidateCount = upperIdx - lowerIdx - 1;

    if (
      lowerIdx < tIdx &&
      tIdx < upperIdx &&
      candidateCount >= cfg.minCandidates &&
      candidateCount <= cfg.maxCandidates &&
      tIdx - lowerIdx >= minSideGap &&
      upperIdx - tIdx >= minSideGap
    ) {
      return {
        id,
        puzzleNumber,
        date,
        dictionaryVersion: dict.version,
        mode,
        difficulty,
        lower,
        upper,
        target,
        maxGuesses: cfg.maxGuesses,
        maxHints: cfg.maxHints,
      };
    }
  }

  throw new Error(`Failed to generate valid ${difficulty} puzzle after ${maxAttempts} attempts.`);
}
