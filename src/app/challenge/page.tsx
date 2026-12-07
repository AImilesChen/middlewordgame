import { Suspense } from "react";
import type { Metadata } from "next";
import { ChallengeClient } from "@/components/game/ChallengeClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Middle Word Friend Challenge – Share a Puzzle Link",
  description:
    "Create a spoiler-free Middle Word challenge link and send it to a friend. Both players solve the exact same alphabetical word puzzle and compare guesses, hints, and speed.",
  alternates: { canonical: "/challenge" },
};

export default function ChallengePage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Friend Challenge
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Play a seeded puzzle and share a spoiler-free link so friends face the exact same word
            and boundaries—no accounts or live rooms required.
          </p>
        </div>

        <div className="mt-5">
          <Suspense
            fallback={
              <div className="mx-auto max-w-[580px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
                Loading Friend Challenge…
              </div>
            }
          >
            <ChallengeClient />
          </Suspense>
        </div>
      </section>

      <ExploreMoreSection currentPath="/challenge" />
    </div>
  );
}
