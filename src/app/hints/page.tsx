import type { Metadata } from "next";
import Link from "next/link";
import { DailyHintsClient } from "@/components/game/DailyHintsClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Hint Today – Daily Middle Word Game Clues",
  description:
    "Get today's Middle Word Hint without spoiling the answer. Reveal progressive clues for MiddleWordGame.win's Daily Middle Word Game: starting range, first letter, word length, and opening letters.",
  alternates: { canonical: "/hints" },
};

const HINTS_FAQS: FaqItem[] = [
  {
    question: "Which puzzle does Middle Word Hint Today match?",
    answer:
      "Every Middle Word Hint on this page is synced directly with MiddleWordGame.win's original Daily Middle Word Game for the current UTC date. We are an independent site and do not publish clues for PZL or other websites.",
  },
  {
    question: "Does reading hints here use up my in-game hints?",
    answer:
      "No. Viewing progressive clues on this page does not touch your in-game hint counter, though using the built-in Hint button on the board is the fastest way if you want hints tracked on your score card.",
  },
  {
    question: "When do today's Middle Word Hints update?",
    answer:
      "Hints update automatically every day at 00:00 UTC the exact moment a new Daily Middle Word Game unlocks.",
  },
  {
    question: "Where can I see today's full Middle Word answer if I am still stuck?",
    answer:
      "Open our spoiler-protected Daily Answers page (/answers) to reveal today's MiddleWordGame.win solution, or narrow your remaining letters with our Middle Word Solver (/solver).",
  },
];

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Middle Word Game", item: "https://middlewordgame.win/" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Middle Word Hint Today",
      item: "https://middlewordgame.win/hints",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HINTS_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function HintsPage() {
  return (
    <div className="pb-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Hint Today
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Progressive, spoiler-safe clues synced with today&apos;s Middle Word Game Daily
            Challenge. Reveal one Middle Word Hint at a time so you can still solve the board
            yourself.
          </p>
        </div>

        <div className="mt-6">
          <DailyHintsClient />
        </div>
      </section>

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Spoiler-Safe Nudge System
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              How to Use Today&apos;s Middle Word Hint Effectively
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Before checking the full answer to today&apos;s <strong className="text-[#172D24]">Middle Word Game</strong>,
              try expanding just one clue above and taking two more binary-search guesses. Knowing
              the opening letter or exact word length usually cuts a 40-word corridor down to fewer
              than five everyday English words.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Every Middle Word Hint on this page is generated directly from MiddleWordGame.win&apos;s
              frozen UTC puzzle schedule so the puzzle number, date, and dictionary version always
              match our home board. Learn more solving techniques in our{" "}
              <Link href="/strategy" className="font-semibold text-[#267653] underline">
                Middle Word Strategy Guide
              </Link>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#7A4B08]">
              Four Clue Levels
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              From Gentle to Specific
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#4A6359]">
              <li>Starting earlier/later boundary pair and candidate count</li>
              <li>First letter of today&apos;s hidden Middle Word</li>
              <li>Exact letter count (word length)</li>
              <li>Opening two letters plus the final letter</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Middle Word Hint FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={HINTS_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/hints" />
    </div>
  );
}
