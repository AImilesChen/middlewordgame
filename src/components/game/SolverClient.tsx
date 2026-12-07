"use client";

import { useEffect, useMemo, useState } from "react";
import { loadGameAssets, type LoadedGameAssets } from "@/lib/dictionary/loader";
import { solveMiddleWord } from "@/lib/solver";
import { copyToClipboard } from "@/lib/share";
import { IconAlert, IconCheck, IconCopy, IconRefresh, IconSearch } from "./Icons";

export function SolverClient() {
  const [assets, setAssets] = useState<LoadedGameAssets | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [lower, setLower] = useState("apple");
  const [upper, setUpper] = useState("banana");
  const [wordLength, setWordLength] = useState("");
  const [startsWith, setStartsWith] = useState("");
  const [excludeRaw, setExcludeRaw] = useState("");
  const [copied, setCopied] = useState(false);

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
      excludeWords,
      maxResults: 200,
    });
  }, [assets, excludeRaw, lower, startsWith, upper, wordLength]);

  const handleReset = () => {
    setLower("");
    setUpper("");
    setWordLength("");
    setStartsWith("");
    setExcludeRaw("");
    setCopied(false);
  };

  const handleCopyList = async () => {
    if (!result || !result.ok || result.candidates.length === 0) return;
    const ok = await copyToClipboard(result.candidates.join(", "));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loadError) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-[780px] rounded-2xl border border-[#F5C2C0] bg-[#FEF3F2] p-6 text-center text-sm text-[#7A271A]"
      >
        <IconAlert className="mx-auto h-7 w-7 text-[#B42318]" />
        <p className="mt-2 font-semibold">{loadError}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[780px] space-y-5">
      {/* Input Card */}
      <section className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="solver-lower" className="block text-xs font-bold uppercase tracking-wider text-[#1D5694]">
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
              className="mt-1.5 min-h-12 w-full rounded-xl border border-[#C2D4CA] bg-white px-4 font-medium text-[#172D24]"
            />
          </div>
          <div>
            <label htmlFor="solver-upper" className="block text-xs font-bold uppercase tracking-wider text-[#7A4B08]">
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
              className="mt-1.5 min-h-12 w-full rounded-xl border border-[#C2D4CA] bg-white px-4 font-medium text-[#172D24]"
            />
          </div>
        </div>

        {/* Optional Filters */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              placeholder="e.g. ar"
              className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24]"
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
              className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24]"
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
              className="mt-1 min-h-11 w-full rounded-xl border border-[#C2D4CA] bg-white px-3.5 text-sm text-[#172D24]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#4A6359]">
            {assets
              ? `Searching ${assets.dict.size.toLocaleString()} English words (Dictionary ${assets.dict.version})`
              : "Loading English dictionary…"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-xs font-semibold text-[#4A6359] hover:text-[#172D24]"
            >
              <IconRefresh className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleCopyList}
              disabled={!result?.ok || result.candidates.length === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#267653] px-3.5 text-xs font-bold text-white transition hover:bg-[#1D5D41] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? <IconCheck className="h-3.5 w-3.5" /> : <IconCopy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied!" : "Copy Candidates"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Results Area */}
      {!assets ? (
        <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 text-center text-sm text-[#4A6359]">
          Loading dictionary…
        </div>
      ) : result && !result.ok ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-[#E5A447] bg-[#FEF5E7] p-4 text-sm font-medium text-[#7A4B08]"
        >
          <IconAlert className="h-5 w-5 shrink-0" />
          <span>{result.error}</span>
        </div>
      ) : result ? (
        <section className="rounded-2xl border border-[#D5E1DA] bg-white p-5 sm:p-6">
          {/* Recommended Midpoint */}
          {result.recommendedMidpoint ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#267653]/30 bg-[#E8F5EE] p-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#267653]">
                  Recommended Midpoint Guess
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                  {result.recommendedMidpoint}
                </div>
              </div>
              <div className="text-right text-xs text-[#4A6359]">
                <div className="font-semibold text-[#172D24]">
                  {result.totalMatching.toLocaleString()} matching{" "}
                  {result.totalMatching === 1 ? "word" : "words"}
                </div>
                <div>Splits the remaining list in half</div>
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
                Try widening your boundaries or clearing the length, prefix, or excluded-word
                filters.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A6359]">
                <span>
                  Showing {result.candidates.length.toLocaleString()} of{" "}
                  {result.totalMatching.toLocaleString()} matching words (alphabetical order)
                </span>
                {result.truncated ? (
                  <span className="font-semibold text-[#7A4B08]">
                    Narrow your range or add a filter to see all matches
                  </span>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {result.candidates.map((word) => {
                  const isMid = word === result.recommendedMidpoint;
                  return (
                    <span
                      key={word}
                      className={`rounded-lg px-2.5 py-1 font-mono text-sm ${
                        isMid
                          ? "bg-[#267653] font-bold text-white"
                          : "border border-[#E5EDE8] bg-[#F3F6F4] text-[#172D24]"
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            </>
          )}
        </section>
      ) : null}

      <p className="text-xs leading-relaxed text-[#4A6359]">
        <strong>Dictionary Note:</strong> This solver uses MiddleWordGame.win&apos;s licensed{" "}
        <code>v1</code> English word list (SCOWL). Third-party word games may use different
        dictionaries, so exact answers on other websites cannot be guaranteed.
      </p>
    </div>
  );
}
