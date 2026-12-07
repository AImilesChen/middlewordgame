import type { Metadata } from "next";
import { TimedBoardClient } from "@/components/game/TimedBoardClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Timed Middle Word Game – 60s, 120s & 180s Time Attack",
  description:
    "Race the clock in Middle Word Time Attack. Choose a 60, 120, or 180-second countdown, solve Classic alphabetical word ranges in 10 guesses, and set your fastest time.",
  alternates: { canonical: "/timed" },
};

export default function TimedModePage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Time Attack
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Pick 60, 120, or 180 seconds and solve a Classic puzzle before time or guesses run out.
            Fastest wins are tracked separately from Daily and Unlimited modes.
          </p>
        </div>

        <div className="mt-5">
          <TimedBoardClient />
        </div>
      </section>

      <ExploreMoreSection currentPath="/timed" />
    </div>
  );
}
