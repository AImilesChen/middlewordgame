import type { Metadata } from "next";
import { SolverClient } from "@/components/game/SolverClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Middle Word Solver – Find Words Between Two Boundaries",
  description:
    "Free alphabetical Middle Word Solver. Enter two boundary words plus optional length, starting letters, and exclusions to list matching English words and the optimal midpoint guess.",
  alternates: { canonical: "/solver" },
};

export default function SolverPage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[780px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Solver
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Enter two alphabetical boundary words to see every matching word in our dictionary,
            filter by length or prefix, and spot the optimal binary-search midpoint.
          </p>
        </div>

        <div className="mt-6">
          <SolverClient />
        </div>

        <div className="mx-auto mt-10 max-w-[780px] grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E5EDE8] bg-white p-5">
            <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              How to Use the Midpoint Recommendation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              The highlighted midpoint word divides the remaining candidate list cleanly in half.
              Guessing near the midpoint guarantees each turn eliminates roughly 50% of the search
              space, regardless of whether the hidden word is earlier or later.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5EDE8] bg-white p-5">
            <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              Filtering with Hints
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              If you unlocked a first-letter or word-length hint during a puzzle, enter those
              constraints above and list any already-guessed words in the exclusions box to narrow
              the remaining candidates down to a handful of choices.
            </p>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/solver" />
    </div>
  );
}
