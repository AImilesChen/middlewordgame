export interface DictionaryIndex {
  version: string;
  words: readonly string[];
  size: number;
  indexOf(word: string): number;
  has(word: string): boolean;
  wordAt(index: number): string | undefined;
  countBetween(lower: string, upper: string): number;
}

export function normalizeWord(input: string): string {
  return input.trim().toLowerCase();
}

export function asciiCompare(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Binary search over a strictly ascending ASCII-sorted string array.
 * Returns -1 when not found.
 */
export function binarySearchWord(words: readonly string[], target: string): number {
  let lo = 0;
  let hi = words.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const midWord = words[mid];
    if (midWord === target) return mid;
    if (midWord < target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return -1;
}

export function createDictionaryIndex(version: string, words: readonly string[]): DictionaryIndex {
  if (words.length < 3) {
    throw new Error("Dictionary must contain at least 3 words.");
  }

  const indexOf = (word: string): number => binarySearchWord(words, word);
  const has = (word: string): boolean => indexOf(word) !== -1;
  const wordAt = (idx: number): string | undefined => words[idx];
  const countBetween = (lower: string, upper: string): number => {
    const lIdx = indexOf(lower);
    const uIdx = indexOf(upper);
    if (lIdx === -1 || uIdx === -1 || uIdx <= lIdx) return 0;
    return uIdx - lIdx - 1;
  };

  return {
    version,
    words,
    size: words.length,
    indexOf,
    has,
    wordAt,
    countBetween,
  };
}

export function verifySortedUniqueDictionary(words: readonly string[]): {
  ok: boolean;
  reason?: string;
} {
  if (words.length === 0) return { ok: false, reason: "Dictionary is empty." };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (!/^[a-z]+$/.test(w)) {
      return { ok: false, reason: `Invalid word format at index ${i}: "${w}"` };
    }
    if (i > 0 && !(words[i - 1] < w)) {
      return {
        ok: false,
        reason: `Dictionary not strictly sorted/unique at index ${i}: "${words[i - 1]}" >= "${w}"`,
      };
    }
  }
  return { ok: true };
}
