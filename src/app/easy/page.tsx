import type { Metadata } from "next";
import Link from "next/link";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Easy Middle Word Game – Beginner Alphabetical Word Puzzle",
  description:
    "Play Easy Middle Word Game online for free. Tight 30–80 word alphabetical ranges, everyday English vocabulary, 12 guesses, and 3 helpful hints—ideal for beginners and learners.",
  alternates: { canonical: "/easy" },
};

const EASY_FAQS: FaqItem[] = [
  {
    question: "What makes Easy Middle Word different from Classic mode?",
    answer:
      "Easy Middle Word narrows the starting range to 30–80 dictionary entries (instead of 100–300), draws exclusively from 2,365 core everyday English words, and grants 12 guesses plus 3 progressive hints.",
  },
  {
    question: "Is Easy Middle Word Game good for English learners and students?",
    answer:
      "Yes. Because Easy Middle Word avoids obscure vocabulary and rewards alphabetical ordering, teachers and ESL students use it as a quick 2-minute dictionary and vocabulary warm-up.",
  },
  {
    question: "Does Easy Middle Word save my progress separately from Unlimited Classic?",
    answer:
      "Yes. Your in-progress Easy Middle Word Game board is stored under its own local key, so switching to Classic or Hard mode never erases your current round.",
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
      name: "Easy Middle Word Game",
      item: "https://middlewordgame.win/easy",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: EASY_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function EasyModePage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Spacious Easy Board */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Easy Middle Word Game<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Relaxed alphabetical guessing with everyday vocabulary, 30–80 word corridors, 12
                guesses, and 3 hints.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#4A6359]">
                Easy
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#267653]">
                12
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                guesses
              </span>
            </div>
          </div>

          <MiddleWordBoard mode="unlimited" lockedDifficulty="easy" />
        </div>
      </section>

      {/* 01 / BEGINNER TIER */}
      <section
        aria-labelledby="sec-easy-overview"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Beginner Tier —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-easy-overview"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Why start with Easy Middle Word.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              <strong className="text-[#172D24]">Easy Middle Word</strong> draws hidden targets
              exclusively from our core 2,365-word everyday English pool and keeps every opening
              corridor tight (30–80 words). It is the friendliest way to learn alphabetical binary
              search before stepping up to{" "}
              <Link href="/" className="font-semibold text-[#267653] underline underline-offset-4">
                Daily Classic
              </Link>{" "}
              or{" "}
              <Link
                href="/hard"
                className="font-semibold text-[#267653] underline underline-offset-4"
              >
                Hard Middle Word
              </Link>
              .
            </p>

            <div className="mt-7 rounded-2xl border border-[#D5E1DA] bg-white p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                Quick strategy for 4-guess solves
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                With only 30–80 candidates between boundaries, two well-centered guesses usually
                narrow the board to fewer than 10 words—letting you solve most Easy Middle Word Game
                rounds in 4–5 turns without spending a single hint.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / FAQ */}
      <section
        aria-labelledby="sec-easy-faq"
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
              id="sec-easy-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Easy mode questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={EASY_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/easy" tone="surface" />
    </>
  );
}
