import type { Metadata } from "next";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Hard Middle Word Game – Expert No-Hint Word Puzzle",
  description:
    "Test your vocabulary in Hard Middle Word Game. Wide 500–1,500 word ranges, 10 guesses, and zero hints. Free unlimited rounds in your browser.",
  alternates: { canonical: "/hard" },
};

export default function HardModePage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Hard Middle Word Game
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Built for vocabulary experts: 500–1,500 words between boundaries, 10 guesses, and zero
            hints. Every midpoint guess counts.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="unlimited" lockedDifficulty="hard" />
        </div>

        <div className="mx-auto mt-10 grid max-w-[780px] grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E5EDE8] bg-white p-5">
            <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              How Hard Mode Works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              Hard Mode widens the alphabetical corridor to 500–1,500 dictionary words and disables
              all hints. Because 2¹⁰ = 1,024, pure alphabetical binary search is mathematically
              essential to solve Hard puzzles reliably within 10 guesses.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5EDE8] bg-white p-5">
            <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              Pro Strategy for Wide Ranges
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              Watch the dictionary distance feedback on your first three guesses. If a guess lands
              350 words away inside a 1,000-word range, jump roughly a third of the remaining
              alphabetical span rather than nudging one prefix at a time.
            </p>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/hard" />
    </div>
  );
}
