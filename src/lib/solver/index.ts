import { normalizeWord, type DictionaryIndex } from "../dictionary";

export interface SolverOptions {
  lower: string;
  upper: string;
  wordLength?: number | null;
  startsWith?: string;
  endsWith?: string;
  excludeWords?: string[];
  maxResults?: number;
}

export interface SolverResult {
  ok: boolean;
  error?: string;
  lower: string;
  upper: string;
  lowerInDict: boolean;
  upperInDict: boolean;
  totalBetween: number;
  totalMatching: number;
  candidates: string[];
  recommendedMidpoint: string | null;
  truncated: boolean;
}

/** First index i where words[i] > target (strictly greater in ASCII order). */
function firstStrictlyGreaterIndex(words: readonly string[], target: string): number {
  let lo = 0;
  let hi = words.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (words[mid] <= target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/** First index i where words[i] >= target (lower bound in ASCII order). */
function firstGreaterOrEqualIndex(words: readonly string[], target: string): number {
  let lo = 0;
  let hi = words.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (words[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

export function solveMiddleWord(
  dict: DictionaryIndex,
  options: SolverOptions
): SolverResult {
  const lower = normalizeWord(options.lower);
  const upper = normalizeWord(options.upper);
  const maxResults = options.maxResults ?? 200;

  const emptyBase = {
    lower,
    upper,
    lowerInDict: false,
    upperInDict: false,
    totalBetween: 0,
    totalMatching: 0,
    candidates: [] as string[],
    recommendedMidpoint: null as string | null,
    truncated: false,
  };

  if (!lower || !upper) {
    return {
      ...emptyBase,
      ok: false,
      error: "Enter both an earlier boundary word and a later boundary word.",
    };
  }

  if (!/^[a-z]+$/.test(lower) || !/^[a-z]+$/.test(upper)) {
    return {
      ...emptyBase,
      ok: false,
      error: "Boundary words must contain only English letters (a–z).",
    };
  }

  if (lower >= upper) {
    return {
      ...emptyBase,
      ok: false,
      error: `Earlier boundary ("${lower}") must come alphabetically before later boundary ("${upper}").`,
    };
  }

  const lowerInDict = dict.has(lower);
  const upperInDict = dict.has(upper);

  const startIdx = firstStrictlyGreaterIndex(dict.words, lower);
  const endIdx = firstGreaterOrEqualIndex(dict.words, upper); // exclusive
  const totalBetween = Math.max(0, endIdx - startIdx);

  const prefix = options.startsWith ? normalizeWord(options.startsWith) : "";
  if (prefix && !/^[a-z]+$/.test(prefix)) {
    return {
      ...emptyBase,
      lowerInDict,
      upperInDict,
      totalBetween,
      ok: false,
      error: "Starting letters filter must contain only English letters (a–z).",
    };
  }

  const suffix = options.endsWith ? normalizeWord(options.endsWith) : "";
  if (suffix && !/^[a-z]+$/.test(suffix)) {
    return {
      ...emptyBase,
      lowerInDict,
      upperInDict,
      totalBetween,
      ok: false,
      error: "Ending letters filter must contain only English letters (a–z).",
    };
  }

  const excludeSet = new Set(
    (options.excludeWords ?? []).map((w) => normalizeWord(w)).filter(Boolean)
  );
  const lengthFilter =
    typeof options.wordLength === "number" && options.wordLength > 0
      ? options.wordLength
      : null;

  const matched: string[] = [];
  for (let i = startIdx; i < endIdx; i++) {
    const w = dict.words[i];
    if (lengthFilter !== null && w.length !== lengthFilter) continue;
    if (prefix && !w.startsWith(prefix)) continue;
    if (suffix && !w.endsWith(suffix)) continue;
    if (excludeSet.has(w)) continue;
    matched.push(w);
  }

  const totalMatching = matched.length;
  const recommendedMidpoint =
    totalMatching > 0 ? matched[Math.floor(totalMatching / 2)] : null;
  const truncated = totalMatching > maxResults;
  const candidates = truncated ? matched.slice(0, maxResults) : matched;

  return {
    ok: true,
    lower,
    upper,
    lowerInDict,
    upperInDict,
    totalBetween,
    totalMatching,
    candidates,
    recommendedMidpoint,
    truncated,
  };
}
