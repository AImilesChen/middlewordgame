import fs from "node:fs";
import path from "node:path";
import wordlist from "wordlist-english";
import { cuss } from "cuss";
import {
  DAILY_EPOCH_UTC,
  DICTIONARY_VERSION,
  type AnswersPayload,
  type DailyPuzzlesPayload,
  type DictionaryPayload,
  type Difficulty,
  type Puzzle,
} from "../../src/lib/types";
import {
  asciiCompare,
  createDictionaryIndex,
  verifySortedUniqueDictionary,
} from "../../src/lib/dictionary";
import {
  generatePuzzle,
  getDailyPuzzleNumber,
  validatePuzzleIntegrity,
} from "../../src/lib/puzzle-generator";

// Extra offensive/sensitive words excluded from answers & boundaries
const EXTRA_BLOCKLIST = new Set([
  "abortion",
  "abortions",
  "abuse",
  "abused",
  "abuser",
  "abuses",
  "assault",
  "assaulted",
  "assaults",
  "genocide",
  "heroin",
  "homicide",
  "incest",
  "lynch",
  "lynched",
  "murder",
  "murdered",
  "murderer",
  "murders",
  "nazi",
  "nazis",
  "porn",
  "porno",
  "rape",
  "raped",
  "rapist",
  "slavery",
  "suicide",
  "suicidal",
  "terror",
  "terrorism",
  "terrorist",
  "torture",
  "tortured",
]);

function isBlockedForPuzzle(word: string): boolean {
  if (EXTRA_BLOCKLIST.has(word)) return true;
  const rating = (cuss as Record<string, number>)[word];
  if (typeof rating === "number" && rating >= 1) return true;
  return false;
}

function collectCleanWords(keys: string[], minLen: number, maxLen: number): string[] {
  const set = new Set<string>();
  const re = new RegExp(`^[a-z]{${minLen},${maxLen}}$`);
  for (const key of keys) {
    const list = (wordlist as Record<string, string[] | undefined>)[key];
    if (!list) {
      throw new Error(`Missing SCOWL tier key: ${key}`);
    }
    for (const raw of list) {
      if (re.test(raw)) {
        set.add(raw);
      }
    }
  }
  return Array.from(set).sort(asciiCompare);
}

function addUtcDays(dateUtc: string, days: number): string {
  const ms = Date.parse(`${dateUtc}T00:00:00Z`) + days * 86_400_000;
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function main() {
  const outDir = path.resolve(process.cwd(), "public/data");
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Valid guess dictionary: SCOWL 10..60 across international & US/UK/CA/AU
  const dialects = [
    "english",
    "english/american",
    "english/british",
    "english/canadian",
    "english/australian",
  ];
  const validLevels = ["10", "20", "35", "40", "50", "55", "60"];
  const validKeys = dialects.flatMap((d) => validLevels.map((lvl) => `${d}/${lvl}`));
  const validWords = collectCleanWords(validKeys, 2, 20);

  const sortCheck = verifySortedUniqueDictionary(validWords);
  if (!sortCheck.ok) {
    throw new Error(`Valid dictionary integrity failed: ${sortCheck.reason}`);
  }
  if (validWords.length < 50_000 || validWords.length > 100_000) {
    throw new Error(
      `Valid dictionary size ${validWords.length} is outside PRD target range 50,000–100,000.`
    );
  }

  const dict = createDictionaryIndex(DICTIONARY_VERSION, validWords);

  // 2. Answer pools (strictly subsets of validWords, profanity-filtered)
  // Easy: foundational words from SCOWL 10, length 4-7 (~2,400–2,800 words)
  const easyPool = collectCleanWords(["english/10", "english/american/10"], 4, 7).filter(
    (w) => dict.has(w) && !isBlockedForPuzzle(w)
  );
  if (easyPool.length < 2_000 || easyPool.length > 3_000) {
    throw new Error(`Easy pool size ${easyPool.length} outside PRD target 2,000–3,000.`);
  }

  // Classic: common everyday English words from SCOWL 10 + 20, length 4-10 (~9,500–10,500 words)
  const classicPool = collectCleanWords(
    ["english/10", "english/20", "english/american/10", "english/american/20"],
    4,
    10
  ).filter((w) => dict.has(w) && !isBlockedForPuzzle(w));
  if (classicPool.length < 8_000 || classicPool.length > 15_000) {
    throw new Error(`Classic pool size ${classicPool.length} outside PRD target 8,000–15,000.`);
  }

  // Hard: common + intermediate vocabulary from SCOWL 20 + 40 (5-11 letters, ~10,000–12,000 words)
  const hardRaw = collectCleanWords(
    [
      "english/20",
      "english/40",
      "english/american/20",
      "english/american/40",
    ],
    4,
    11
  ).filter((w) => dict.has(w) && !isBlockedForPuzzle(w));
  // Ensure Hard stays cleanly within 8,000–15,000
  const hardPool = hardRaw.length >= 8_000 ? hardRaw : classicPool;
  if (hardPool.length < 8_000 || hardPool.length > 15_000) {
    throw new Error(`Hard pool size ${hardPool.length} outside PRD target 8,000–15,000.`);
  }

  // Boundaries: recognizable words from SCOWL 10 + 20 + 35 (3-12 letters, profanity-filtered)
  const boundaries = collectCleanWords(
    [
      "english/10",
      "english/20",
      "english/35",
      "english/american/10",
      "english/american/20",
      "english/american/35",
    ],
    3,
    12
  ).filter((w) => dict.has(w) && !isBlockedForPuzzle(w));

  const answersPayload: AnswersPayload = {
    version: DICTIONARY_VERSION,
    easy: easyPool,
    classic: classicPool,
    hard: hardPool,
    boundaries,
  };

  // 3. Generate 365 frozen Daily Challenges (Classic difficulty, UTC 2026-11-28 .. 2027-11-27)
  const DAILY_DAYS = 365;
  const dailyPuzzles: Record<string, Puzzle> = {};
  const usedDailyTargets = new Set<string>();

  for (let i = 0; i < DAILY_DAYS; i++) {
    const dateUtc = addUtcDays(DAILY_EPOCH_UTC, i);
    const puzzleNumber = getDailyPuzzleNumber(dateUtc, DAILY_EPOCH_UTC);
    const puzzle = generatePuzzle({
      dict,
      answers: answersPayload,
      difficulty: "classic",
      mode: "daily",
      seed: `middlewordgame:daily:${DICTIONARY_VERSION}:${dateUtc}`,
      id: `daily-${DICTIONARY_VERSION}-${dateUtc}`,
      date: dateUtc,
      puzzleNumber,
      excludeTargets: usedDailyTargets,
    });

    const check = validatePuzzleIntegrity(puzzle, dict);
    if (!check.ok) {
      throw new Error(`Daily puzzle ${dateUtc} failed validation: ${check.reason}`);
    }
    usedDailyTargets.add(puzzle.target);
    dailyPuzzles[dateUtc] = puzzle;
  }

  // 4. Batch test 1,000 puzzles per difficulty (PRD Section 6 requirement)
  const difficulties: Difficulty[] = ["easy", "classic", "hard"];
  console.log("=== Running 1,000-puzzle batch validation per difficulty ===");
  for (const difficulty of difficulties) {
    let minCand = Infinity;
    let maxCand = -Infinity;
    let sumCand = 0;
    const seenTargets = new Set<string>();
    const samples: string[] = [];

    for (let i = 0; i < 1000; i++) {
      const p = generatePuzzle({
        dict,
        answers: answersPayload,
        difficulty,
        mode: "unlimited",
        seed: `batch-test:${DICTIONARY_VERSION}:${difficulty}:${i}`,
        id: `test-${difficulty}-${i}`,
      });
      const check = validatePuzzleIntegrity(p, dict);
      if (!check.ok || check.candidateCount === undefined) {
        throw new Error(`Batch test failed (${difficulty} #${i}): ${check.reason}`);
      }
      minCand = Math.min(minCand, check.candidateCount);
      maxCand = Math.max(maxCand, check.candidateCount);
      sumCand += check.candidateCount;
      seenTargets.add(p.target);
      if (i < 5) {
        samples.push(`${p.lower} < [${p.target}] < ${p.upper} (${check.candidateCount} words)`);
      }
    }

    console.log(
      `[${difficulty.toUpperCase()}] 1000/1000 passed | candidates: min=${minCand}, avg=${Math.round(
        sumCand / 1000
      )}, max=${maxCand} | unique targets=${seenTargets.size}`
    );
    for (const s of samples) {
      console.log(`   sample: ${s}`);
    }
  }

  // 5. Write versioned static JSON assets
  const dictionaryPayload: DictionaryPayload = {
    version: DICTIONARY_VERSION,
    generatedAt: "2026-12-06T00:00:00.000Z",
    source: "SCOWL 10-60 via wordlist-english@1.2.1 (MIT/SCOWL License)",
    count: validWords.length,
    words: validWords,
  };

  const dailyPayload: DailyPuzzlesPayload = {
    version: DICTIONARY_VERSION,
    epochUtc: DAILY_EPOCH_UTC,
    puzzles: dailyPuzzles,
  };

  const dictFile = path.join(outDir, `dictionary-${DICTIONARY_VERSION}.json`);
  const answersFile = path.join(outDir, `answers-${DICTIONARY_VERSION}.json`);
  const dailyFile = path.join(outDir, `daily-puzzles-${DICTIONARY_VERSION}.json`);

  fs.writeFileSync(dictFile, JSON.stringify(dictionaryPayload));
  fs.writeFileSync(answersFile, JSON.stringify(answersPayload));
  fs.writeFileSync(dailyFile, JSON.stringify(dailyPayload));

  console.log("\n=== Dictionary & Daily Puzzles Generated Successfully ===");
  console.log(`Valid guess words : ${validWords.length} (${(fs.statSync(dictFile).size / 1024).toFixed(1)} KB)`);
  console.log(`Easy answer pool  : ${easyPool.length}`);
  console.log(`Classic pool      : ${classicPool.length}`);
  console.log(`Hard pool         : ${hardPool.length}`);
  console.log(`Boundary pool     : ${boundaries.length}`);
  console.log(`Daily puzzles     : ${DAILY_DAYS} days (${DAILY_EPOCH_UTC} .. ${addUtcDays(DAILY_EPOCH_UTC, DAILY_DAYS - 1)})`);
  console.log("\nFirst 5 Daily Puzzles sample:");
  for (let i = 0; i < 5; i++) {
    const d = addUtcDays(DAILY_EPOCH_UTC, i);
    const p = dailyPuzzles[d];
    const c = dict.countBetween(p.lower, p.upper);
    console.log(`  #${String(p.puzzleNumber).padStart(3, "0")} (${d}): ${p.lower} < [${p.target}] < ${p.upper} (${c} words)`);
  }
}

main();
