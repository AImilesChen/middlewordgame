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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Spacious Hard Board */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Hard Middle Word Game<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                500–1,500 word alphabetical corridors, 10 guesses, and zero hints—pure binary-search
                deduction.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#E5A447] bg-[#FEF5E7] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#7A4B08]">
                Hard
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#7A4B08]">
                0
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#7A4B08]">
                hints
              </span>
            </div>
          </div>

          <MiddleWordBoard mode="unlimited" lockedDifficulty="hard" />
        </div>
      </section>

      {/* 01 / EXPERT RULESET */}
      <section
        aria-labelledby="sec-hard-overview"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Expert Rules —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-hard-overview"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              How Hard Middle Word tests pure vocabulary recall.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              <strong className="text-[#172D24]">Hard Middle Word</strong> pushes the Middle Word
              Game to its mathematical limit by opening a 500–1,500 word alphabetical span and
              turning off all hints. Every win relies purely on reading dictionary distance jumps
              and bisecting the corridor accurately.
            </p>

            <div className="mt-7 rounded-2xl border border-[#D5E1DA] bg-white p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                Pro tactic for wide-range boards
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                Pay close attention to early distance numbers. If a guess lands 400 words away
                inside a 1,100-word range, jump roughly a third of the remaining span rather than
                creeping one prefix at a time. Want to study optimal splits? Read our{" "}
                <Link
                  href="/strategy"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  Strategy Guide
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / FAQ */}
      <section
        aria-labelledby="sec-hard-faq"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / FAQ —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-hard-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Hard mode questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={HARD_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/hard" tone="surface" />
    </>
  );
}
