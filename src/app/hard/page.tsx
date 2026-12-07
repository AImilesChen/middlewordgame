import type { Metadata } from "next";
import Link from "next/link";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Hard Middle Word Game – Expert No-Hint Alphabetical Puzzle",
  description:
    "Test your vocabulary in Hard Middle Word Game. Wide 500–1,500 word ranges, 10 guesses, and zero hints. Free unlimited expert rounds in your browser.",
  alternates: { canonical: "/hard" },
};

const HARD_FAQS: FaqItem[] = [
  {
    question: "How difficult is Hard Middle Word compared to Classic?",
    answer:
      "Hard Middle Word expands the starting alphabetical corridor to 500–1,500 dictionary words (up to 5× wider than Classic), draws from 10,168 advanced English words, and disables all hints while keeping the 10-guess limit.",
  },
  {
    question: "Is every Hard Middle Word Game puzzle solvable in 10 guesses?",
    answer:
      "Yes. Because binary search cuts the remaining space in half each turn (2^10 = 1,024), disciplined midpoint guessing combined with dictionary distance feedback makes every Hard Middle Word puzzle solvable within 10 turns.",
  },
  {
    question: "Are hints really disabled on Hard Middle Word?",
    answer:
      "Yes—Hard Middle Word Game is strictly no-hints to test pure alphabetical intuition. If you want optional hints while practicing, try Middle Word Unlimited Classic (/unlimited) or Easy Middle Word (/easy).",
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
      name: "Hard Middle Word Game",
      item: "https://middlewordgame.win/hard",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HARD_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function HardModePage() {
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
            Hard Middle Word Game
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Built for vocabulary experts: 500–1,500 words between boundaries, 10 guesses, and zero
            hints. Every midpoint guess counts in Hard Middle Word.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="unlimited" lockedDifficulty="hard" />
        </div>
      </section>

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#7A4B08]">
              Expert Ruleset
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              How Hard Middle Word Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              <strong className="text-[#172D24]">Hard Middle Word</strong> pushes the Middle Word
              Game to its mathematical limit by opening a 500–1,500 word alphabetical span and
              turning off all hints. Every win relies purely on reading dictionary distance jumps
              and bisecting the corridor accurately.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Pro Tactic
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Winning Wide-Range Boards
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              On Hard Middle Word Game boards, pay close attention to early distance numbers. If a
              guess lands 400 words away inside a 1,100-word range, jump roughly a third of the
              remaining span rather than creeping one prefix at a time. Want to study optimal splits?
              Read our{" "}
              <Link href="/strategy" className="font-semibold text-[#267653] underline">
                Strategy Guide
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Hard Middle Word FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={HARD_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/hard" />
    </div>
  );
}
