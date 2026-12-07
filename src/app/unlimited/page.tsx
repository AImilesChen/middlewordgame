import type { Metadata } from "next";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { DIFFICULTY_CONFIGS } from "@/lib/types";

export const metadata: Metadata = {
  title: "Middle Word Unlimited – Endless Alphabetical Word Game",
  description:
    "Play Middle Word Unlimited free online with no daily limit. Choose Easy, Classic, or Hard difficulty and sharpen your alphabetical word-guessing skills.",
  alternates: {
    canonical: "/unlimited",
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://middlewordgame.win/" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Unlimited",
      item: "https://middlewordgame.win/unlimited",
    },
  ],
};

export default function UnlimitedPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />

      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[580px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Unlimited
          </h1>
          <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
            Play endless alphabetical word puzzles on Easy, Classic, or Hard—your streak saves
            locally.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="unlimited" />
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 sm:p-8">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Choose Your Unlimited Difficulty
          </h2>
          <p className="mt-2 text-sm text-[#4A6359] sm:text-base">
            Every round draws a fresh hidden word from our licensed English vocabulary and avoids
            your last 50 played targets.
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D5E1DA] text-xs uppercase tracking-wider text-[#4A6359]">
                  <th className="py-3 pr-4">Difficulty</th>
                  <th className="py-3 pr-4">Starting Window</th>
                  <th className="py-3 pr-4">Guesses</th>
                  <th className="py-3 pr-4">Free Hints</th>
                  <th className="py-3">Answer Vocabulary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDE8]">
                {(["easy", "classic", "hard"] as const).map((key) => {
                  const cfg = DIFFICULTY_CONFIGS[key];
                  return (
                    <tr key={key} className="text-[#172D24]">
                      <td className="py-3 pr-4 font-bold">{cfg.label}</td>
                      <td className="py-3 pr-4 tabular-nums">
                        {cfg.minCandidates}–{cfg.maxCandidates} words
                      </td>
                      <td className="py-3 pr-4 tabular-nums">{cfg.maxGuesses}</td>
                      <td className="py-3 pr-4 tabular-nums">{cfg.maxHints}</td>
                      <td className="py-3 text-[#4A6359]">{cfg.poolDescription}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/unlimited" />
    </>
  );
}
