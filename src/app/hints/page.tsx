import type { Metadata } from "next";
import { DailyHintsClient } from "@/components/game/DailyHintsClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Middle Word Hint Today – Progressive Daily Clues",
  description:
    "Need a gentle nudge on today's MiddleWordGame.win puzzle? Reveal progressive spoiler-safe hints one step at a time: starting range, first letter, word length, and opening letters.",
  alternates: { canonical: "/hints" },
};

export default function HintsPage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Hint Today
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Progressive, spoiler-safe clues synced with today&apos;s MiddleWordGame.win Daily
            Challenge. Expand only the clues you need.
          </p>
        </div>

        <div className="mt-6">
          <DailyHintsClient />
        </div>

        <div className="mx-auto mt-10 max-w-[680px] rounded-2xl border border-[#E5EDE8] bg-white p-5 text-sm leading-relaxed text-[#4A6359]">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
            About Our Daily Hints
          </h2>
          <p className="mt-2">
            Every hint on this page is generated directly from MiddleWordGame.win&apos;s frozen UTC
            daily puzzle so the puzzle number, date, and dictionary version always match our home
            board. MiddleWordGame.win is an independent game site and does not publish clues for
            PZL or third-party puzzles.
          </p>
        </div>
      </section>

      <ExploreMoreSection currentPath="/hints" />
    </div>
  );
}
