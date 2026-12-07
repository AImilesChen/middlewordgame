import type { Metadata } from "next";
import { DailyAnswersClient } from "@/components/game/DailyAnswersClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Middle Word Answer Today – Spoiler-Protected Solution",
  description:
    "Check today's spoiler-protected answer and recent past solutions for MiddleWordGame.win's original daily English word puzzle.",
  alternates: { canonical: "/answers" },
};

export default function AnswersPage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[720px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Answer Today
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Official answers for MiddleWordGame.win&apos;s original daily puzzles, hidden behind a
            spoiler toggle by default.
          </p>
        </div>

        <div className="mt-6">
          <DailyAnswersClient />
        </div>

        <div className="mx-auto mt-10 max-w-[720px] rounded-2xl border border-[#E5EDE8] bg-white p-5 text-sm leading-relaxed text-[#4A6359]">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
            Independent Daily Puzzle Policy
          </h2>
          <p className="mt-2">
            Answers listed here correspond strictly to MiddleWordGame.win&apos;s daily puzzles
            (updated at 00:00 UTC) and are never affiliated with PZL or other word game sites.
            Future daily answers remain locked until their UTC release date.
          </p>
        </div>
      </section>

      <ExploreMoreSection currentPath="/answers" />
    </div>
  );
}
