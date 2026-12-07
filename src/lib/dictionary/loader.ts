import {
  DICTIONARY_VERSION,
  type AnswersPayload,
  type DailyPuzzlesPayload,
  type DictionaryPayload,
  type Puzzle,
} from "../types";
import { createDictionaryIndex, verifySortedUniqueDictionary, type DictionaryIndex } from "./index";
import { generatePuzzle, getDailyPuzzleNumber, validatePuzzleIntegrity } from "../puzzle-generator";

export interface LoadedGameAssets {
  dict: DictionaryIndex;
  answers: AnswersPayload;
  dailyPuzzles: DailyPuzzlesPayload;
}

let cachedAssets: LoadedGameAssets | null = null;
let pendingPromise: Promise<LoadedGameAssets> | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "force-cache" });
  if (!res.ok) {
    throw new Error(`Failed to load ${url} (HTTP ${res.status})`);
  }
  return (await res.json()) as T;
}

export async function loadGameAssets(): Promise<LoadedGameAssets> {
  if (cachedAssets) return cachedAssets;
  if (pendingPromise) return pendingPromise;

  pendingPromise = (async () => {
    try {
      const [dictJson, answersJson, dailyJson] = await Promise.all([
        fetchJson<DictionaryPayload>(`/data/dictionary-${DICTIONARY_VERSION}.json`),
        fetchJson<AnswersPayload>(`/data/answers-${DICTIONARY_VERSION}.json`),
        fetchJson<DailyPuzzlesPayload>(`/data/daily-puzzles-${DICTIONARY_VERSION}.json`),
      ]);

      if (!Array.isArray(dictJson.words) || dictJson.words.length < 1000) {
        throw new Error("Dictionary payload is invalid or truncated.");
      }

      const integrity = verifySortedUniqueDictionary(dictJson.words);
      if (!integrity.ok) {
        throw new Error(integrity.reason ?? "Dictionary integrity check failed.");
      }

      const dict = createDictionaryIndex(dictJson.version, dictJson.words);
      const loaded: LoadedGameAssets = {
        dict,
        answers: answersJson,
        dailyPuzzles: dailyJson,
      };
      cachedAssets = loaded;
      return loaded;
    } finally {
      pendingPromise = null;
    }
  })();

  return pendingPromise;
}

export function resetAssetCacheForRetry(): void {
  cachedAssets = null;
  pendingPromise = null;
}

export function resolveDailyPuzzle(assets: LoadedGameAssets, dateUtc: string): Puzzle {
  const frozen = assets.dailyPuzzles.puzzles[dateUtc];
  if (frozen) {
    const check = validatePuzzleIntegrity(frozen, assets.dict);
    if (check.ok) {
      return frozen;
    }
  }

  // Deterministic fallback outside the frozen 365-day window (consistent across all devices)
  const puzzleNumber = getDailyPuzzleNumber(dateUtc, assets.dailyPuzzles.epochUtc);
  return generatePuzzle({
    dict: assets.dict,
    answers: assets.answers,
    difficulty: "classic",
    mode: "daily",
    seed: `middlewordgame:daily:${assets.dict.version}:${dateUtc}`,
    id: `daily-${assets.dict.version}-${dateUtc}`,
    date: dateUtc,
    puzzleNumber,
  });
}
