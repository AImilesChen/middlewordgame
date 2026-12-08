"use client";

import { useEffect, useMemo, useState } from "react";
import { loadGameAssets, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { solveMiddleWord } from "@/lib/solver";
import { copyToClipboard } from "@/lib/share";
import { IconAlert, IconCheck, IconCopy, IconRefresh, IconSearch } from "./Icons";

interface SolverPreset {
  label: string;
  lower: string;
  upper: string;
  wordLength?: string;
  startsWith?: string;
  endsWith?: string;
}

const SOLVER_PRESETS: SolverPreset[] = [
  { label: "apple → banana", lower: "apple", upper: "banana" },
  { label: "revamps → revoked", lower: "revamps", upper: "revoked" },
  { label: "tide → tired (4 letters, -s)", lower: "tide", upper: "tired", wordLength: "4", endsWith: "s" },
];

const SOLVER_STORAGE_KEY = "mw:v1:solver-state";

interface PersistedSolverState {
  lower: string;
  upper: string;
  wordLength: string;
  startsWith: string;
  endsWith: string;
  excludeRaw: string;
}

function readPersistedSolverState(): PersistedSolverState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SOLVER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedSolverState>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      lower: typeof parsed.lower === "string" ? parsed.lower : "",
      upper: typeof parsed.upper === "string" ? parsed.upper : "",
      wordLength: typeof parsed.wordLength === "string" ? parsed.wordLength : "",
      startsWith: typeof parsed.startsWith === "string" ? parsed.startsWith : "",
      endsWith: typeof parsed.endsWith === "string" ? parsed.endsWith : "",
      excludeRaw: typeof parsed.excludeRaw === "string" ? parsed.excludeRaw : "",
    };
  } catch {
    return null;
  }
}

function writePersistedSolverState(state: PersistedSolverState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOLVER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function SolverClient() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [lower, setLower] = useState("apple");
  const [upper, setUpper] = useState("banana");
  const [wordLength, setWordLength] = useState("");
  const [startsWith, setStartsWith] = useState("");
  const [endsWith, setEndsWith] = useState("");
  const [excludeRaw, setExcludeRaw] = useState("");

  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedMidpoint, setCopiedMidpoint] = useState(false);
  const [copiedWord, setCopiedWord] = useState<string | null>(null);

  // Restore saved solver filters so navigating between game pages & /solver preserves state
  useEffect(() => {
    const saved = readPersistedSolverState();
    if (saved) {
      setLower(saved.lower);
      setUpper(saved.upper);
      setWordLength(saved.wordLength);
      setStartsWith(saved.startsWith);
      setEndsWith(saved.endsWith);
      setExcludeRaw(saved.excludeRaw);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writePersistedSolverState({ lower, upper, wordLength, startsWith, endsWith, excludeRaw });
  }, [hydrated, lower, upper, wordLength, startsWith, endsWith, excludeRaw]);

  useEffect(() => {
    let active = true;
    loadGameAssets()
      .then((loaded) => {
        if (active) setAssets(loaded);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : "Could not load dictionary.");
      });
    return () => {
      active = false;
    };
  }, []);

  const result = useMemo(() => {
    if (!assets) return null;
    const parsedLength = wordLength.trim() ? Number.parseInt(wordLength.trim(), 10) : null;
    const excludeWords = excludeRaw
      .split(/[\s,]+/)
      .map((w) => w.trim())
      .filter(Boolean);

    return solveMiddleWord(assets.dict, {
      lower,
      upper,
      wordLength: Number.isNaN(parsedLength) ? null : parsedLength,
      startsWith,
      endsWith,
      excludeWords,
      maxResults: 200,
    });
  }, [assets, endsWith, excludeRaw, lower, startsWith, upper, wordLength]);

  const applyPreset = (preset: SolverPreset) => {
    setLower(preset.lower);
    setUpper(preset.upper);
    setWordLength(preset.wordLength ?? "");
    setStartsWith(preset.startsWith ?? "");
    setEndsWith(preset.endsWith ?? "");
    setExcludeRaw("");
    setCopiedAll(false);
    setCopiedMidpoint(false);
    setCopiedWord(null);
  };

  const handleReset = () => {
    setLower("");
    setUpper("");
    setWordLength("");
    setStartsWith("");
    setEndsWith("");
    setExcludeRaw("");
    setCopiedAll(false);
    setCopiedMidpoint(false);
    setCopiedWord(null);
  };

  const handleCopyList = async () => {
    if (!result || !result.ok || result.candidates.length === 0) return;
    const ok = await copyToClipboard(result.candidates.join(", "));
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleCopyMidpoint = async (word: string) => {
    const ok = await copyToClipboard(word);
    if (ok) {
      setCopiedMidpoint(true);
      window.setTimeout(() => setCopiedMidpoint(false), 2000);
    }
  };

  const handleCopySingleWord = async (word: string) => {
    const ok = await copyToClipboard(word);
    if (ok) {
      setCopiedWord(word);
      window.setTimeout(() => {
        setCopiedWord((curr) => (curr === word ? null : curr));
      }, 1600);
    }
  };

  if (loadError) {
    return (
      <div
        role="alert"
        className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#F5C2C0] bg-[#FEF3F2] p-8 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      {/* Outer Editorial Stage Frame (aligned with homepage & /timed 1040px grid) */}
      <div className="rounded-3xl border border-[#D5E1DA] bg-white p-3.5 shadow-sm sm:p-5">
        {/* Stage Header Strip + Quick Presets */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#267653]">
            <span aria-hidden="true">✦</span>
            <span>
              Middle Word Solver ·{" "}
              {assets ? `${assets.dict.size.toLocaleString()} words (${assets.dict.version})` : "Loading…"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#4A6359]">Try example:</span>
            {SOLVER_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-lg border border-[#D5E1DA] bg-[#F3F6F4] px-2.5 py-1 text-[11px] font-bold text-[#172D24] transition hover:border-[#267653] hover:bg-white hover:text-[#267653]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inner Calm Solver Canvas */}
        <div className="space-y-5 rounded-2xl bg-[#F3F6F4] p-4 sm:p-7">
          {/* Primary Boundaries + Optional Hint Filters */}
          <section aria-label="Solver filters">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="solver-lower"
                  className="block text-xs font-bold uppercase tracking-wider text-[#1D5694]"
                >
                  Earlier Boundary (A →)
                </label>
                <input
                  id="solver-lower"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={lower}
                  onChange={(e) => setLower(e.target.value)}
                  placeholder="e.g. apple"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#C2D4CA] bg-white px-4 text-base font-bold text-[#172D24] focus:border-[#267653]"
                />
              </div>

              <div>
                <label
                  htmlFor="solver-upper"
                  className="block text-xs font-bold uppercase tracking-wider text-[#7A4B08]"
                >
                  Later Boundary (→ Z)
                </label>
                <input
                  id="solver-upper"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={upper}
                  onChange={(e) => setUpper(e.target.value)}
                  placeholder="e.g. banana"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#C2D4CA] bg-white px-4 text-base font-bold text-[#172D24] focus:border-[#267653]"
                />
              </div>
            </div>

            {/* 4 Hint-Aligned Optional Filters */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="solver-prefix" className="block text-xs font-semibold text-[#4A6359]">
                  Starts with (optional)
                </label>
                <input
                  id="solver-prefix"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  value={startsWith}
                  onChange={(e) => setStartsWith(e.target.value)}
                  placeholder="e.g. rev"
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24] focus:border-[#267653]"
                />
              </div>

              <div>
                <label htmlFor="solver-suffix" className="block text-xs font-semibold text-[#4A6359]">
                  Ends with (optional)
                </label>
                <input
                  id="solver-suffix"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  value={endsWith}
                  onChange={(e) => setEndsWith(e.target.value)}
                  placeholder="e.g. s"
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24] focus:border-[#267653]"
                />
              </div>

              <div>
                <label htmlFor="solver-length" className="block text-xs font-semibold text-[#4A6359]">
                  Word length (optional)
                </label>
                <input
                  id="solver-length"
                  type="number"
                  min={2}
                  max={25}
                  value={wordLength}
                  onChange={(e) => setWordLength(e.target.value)}
                  placeholder="Any"
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24] focus:border-[#267653]"
                />
              </div>

              <div>
                <label htmlFor="solver-exclude" className="block text-xs font-semibold text-[#4A6359]">
                  Exclude words (optional)
                </label>
                <input
                  id="solver-exclude"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  value={excludeRaw}
                  onChange={(e) => setExcludeRaw(e.target.value)}
                  placeholder="e.g. apricot, arrow"
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24] focus:border-[#267653]"
                />
              </div>
            </div>
          </section>

          {/* Results Area */}
          {!assets ? (
            <div className="rounded-2xl border border-[#D5E1DA] bg-white p-8 text-center text-sm text-[#4A6359]">
              Loading 79,576-word English dictionary…
            </div>
          ) : result && !result.ok ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-2xl border border-[#E5A447] bg-[#FEF5E7] p-4 text-sm font-semibold text-[#7A4B08]"
            >
              <IconAlert className="h-5 w-5 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : result ? (
            <section className="rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xs sm:p-6">
              {/* Recommended Midpoint Hero Banner with 1-click Narrowing Actions */}
              {result.recommendedMidpoint ? (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#267653]/30 bg-[#E8F5EE] p-4 sm:p-5">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#267653]">
                      Recommended Midpoint Guess
                    </div>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                      <span className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight text-[#172D24] sm:text-3xl">
                        {result.recommendedMidpoint}
                      </span>
                      <span className="text-xs font-semibold text-[#4A6359]">
                        {result.totalMatching.toLocaleString()}{" "}
                        {result.totalMatching === 1 ? "match" : "matches"} · cuts range in half
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyMidpoint(result.recommendedMidpoint!)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#267653] px-3.5 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
                    >
                      {copiedMidpoint ? (
                        <IconCheck className="h-3.5 w-3.5" />
                      ) : (
                        <IconCopy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedMidpoint ? "Copied!" : "Copy Word"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLower(result.recommendedMidpoint!)}
                      title="If the game says Answer is later, set this word as your new Earlier Boundary"
                      className="inline-flex min-h-10 items-center rounded-xl border border-[#387AC1]/40 bg-white px-3 text-xs font-bold text-[#1D5694] transition hover:bg-[#EDF5FC]"
                    >
                      Set as Earlier (A →)
                    </button>

                    <button
                      type="button"
                      onClick={() => setUpper(result.recommendedMidpoint!)}
                      title="If the game says Answer is earlier, set this word as your new Later Boundary"
                      className="inline-flex min-h-10 items-center rounded-xl border border-[#E5A447]/60 bg-white px-3 text-xs font-bold text-[#7A4B08] transition hover:bg-[#FEF5E7]"
                    >
                      Set as Later (→ Z)
                    </button>
                  </div>
                </div>
              ) : null}

              {!result.lowerInDict || !result.upperInDict ? (
                <p className="mb-4 rounded-xl bg-[#EDF5FC] px-3.5 py-2.5 text-xs text-[#1D5694]">
                  Note:{" "}
                  {!result.lowerInDict && !result.upperInDict
                    ? `"${result.lower}" and "${result.upper}" are not in our v1 dictionary, so results are matched strictly by alphabetical order.`
                    : `"${!result.lowerInDict ? result.lower : result.upper}" is not in our v1 dictionary, so results are matched strictly by alphabetical order.`}
                </p>
              ) : null}

              {result.candidates.length === 0 ? (
                <div className="py-8 text-center">
                  <IconSearch className="mx-auto h-7 w-7 text-[#4A6359]" />
                  <p className="mt-2 font-semibold text-[#172D24]">No matching words found</p>
                  <p className="mt-1 text-xs text-[#4A6359]">
                    Try widening your boundaries or clearing the length, starting/ending letters, or
                    excluded-word filters.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6359]">
                    <span>
                      Showing{" "}
                      <strong className="text-[#172D24]">
                        {result.candidates.length.toLocaleString()}
                      </strong>{" "}
                      of {result.totalMatching.toLocaleString()} matching words · Click any word to
                      copy
                    </span>
                    {result.truncated ? (
                      <span className="font-semibold text-[#7A4B08]">
                        Narrow your range or add a filter to view all matches
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 max-h-[260px] overflow-y-auto pr-1">
                    <div className="flex flex-wrap gap-2">
                      {result.candidates.map((word) => {
                        const isMid = word === result.recommendedMidpoint;
                        const isCopied = copiedWord === word;
                        return (
                          <button
                            key={word}
                            type="button"
                            onClick={() => void handleCopySingleWord(word)}
                            className={`rounded-lg px-2.5 py-1.5 font-mono text-sm transition ${
                              isCopied
                                ? "bg-[#172D24] font-bold text-white"
                                : isMid
                                  ? "bg-[#267653] font-bold text-white hover:bg-[#1D5D41]"
                                  : "border border-[#E5EDE8] bg-[#F3F6F4] text-[#172D24] hover:border-[#267653] hover:bg-white"
                            }`}
                          >
                            {isCopied ? `${word} ✓` : word}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </section>
          ) : null}
        </div>

        {/* Bottom Utility Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#4A6359] transition hover:border-[#267653] hover:text-[#172D24]"
            >
              <IconRefresh className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>

            <button
              type="button"
              onClick={handleCopyList}
              disabled={!result?.ok || result.candidates.length === 0}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copiedAll ? (
                <IconCheck className="h-3.5 w-3.5 text-[#267653]" />
              ) : (
                <IconCopy className="h-3.5 w-3.5" />
              )}
              <span>{copiedAll ? "List Copied!" : "Copy All Matches"}</span>
            </button>
          </div>

          <span className="text-xs text-[#4A6359]">
            Powered by SCOWL v1 · 100% local in your browser
          </span>
        </div>
      </div>
    </div>
  );
}
