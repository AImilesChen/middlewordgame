import type { Metadata } from "next";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Easy Middle Word Game – Beginner Alphabetical Word Puzzle",
  description:
    "Play Easy Middle Word Game online for free. Smaller 30–80 word alphabetical ranges, foundational English vocabulary, 12 guesses, and 3 helpful hints.",
  alternates: { canonical: "/easy" },
};

export default function EasyModePage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Easy Middle Word Game
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Relaxed alphabetical guessing with foundational English vocabulary, 30–80 words between
            boundaries, 12 guesses, and up to 3 progressive hints.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="unlimited" lockedDifficulty="easy" />
        </div>

        <div className="mx-auto mt-10 grid max-w-[780px] grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E5EDE8] bg-white p-5">
            <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              Why Start on Easy Mode?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              Easy Mode draws answers exclusively from our core everyday English word pool (2,365
              familiar words) and keeps the initial range tight. It is ideal for warming up,
              practicing binary search, or playing with students and English learners.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5EDE8] bg-white p-5">
            <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              Easy Mode Tip
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              With only 30–80 words between the boundaries, two well-placed midpoint guesses usually
              narrow the range to fewer than 10 words—leaving plenty of turns to zero in on the
              exact answer without even using a hint.
            </p>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/easy" />
    </div>
  );
}
