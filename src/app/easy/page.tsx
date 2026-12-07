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
            Easy Middle Word Game
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Relaxed alphabetical guessing with foundational English vocabulary, 30–80 words between
            boundaries, 12 guesses, and up to 3 progressive hints.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="unlimited" lockedDifficulty="easy" />
        </div>
      </section>

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Beginner-Friendly Tier
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Why Start With Easy Middle Word
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              <strong className="text-[#172D24]">Easy Middle Word</strong> draws hidden targets
              exclusively from our core 2,365-word everyday English pool and keeps every opening
              corridor tight (30–80 words). It is the friendliest way to learn the Middle Word Game
              before stepping up to{" "}
              <Link href="/" className="font-semibold text-[#267653] underline">
                Daily Classic
              </Link>{" "}
              or{" "}
              <Link href="/hard" className="font-semibold text-[#267653] underline">
                Hard Middle Word
              </Link>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Quick Strategy
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Easy Middle Word Tips
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              With only 30–80 candidates between boundaries, two well-centered guesses usually
              narrow the board to fewer than 10 words—letting you solve most Easy Middle Word Game
              rounds in 4–5 turns without spending a single hint.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Easy Middle Word FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={EASY_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/easy" />
    </div>
  );
}
