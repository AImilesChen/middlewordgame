import { Suspense } from "react";
import type { Metadata } from "next";
import { ArchiveClient } from "@/components/game/ArchiveClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Middle Word Archive – Play Past Daily Puzzles",
  description:
    "Browse and play past MiddleWordGame.win daily puzzles by date. Every archive puzzle uses its original frozen word list and saves progress separately from your Daily streak.",
  alternates: { canonical: "/archive" },
};

export default function ArchivePage() {
  return (
    <div className="pb-6">
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[740px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Archive
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Replay any previous MiddleWordGame.win daily puzzle by UTC date. Archive wins are saved
            separately and never overwrite your live Daily Challenge streak.
          </p>
        </div>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="mx-auto max-w-[820px] rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 text-center text-sm text-[#4A6359]">
                Loading Middle Word Archive…
              </div>
            }
          >
            <ArchiveClient />
          </Suspense>
        </div>
      </section>

      <ExploreMoreSection currentPath="/archive" />
    </div>
  );
}
