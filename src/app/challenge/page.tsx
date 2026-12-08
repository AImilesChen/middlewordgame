import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChallengeClient } from "@/components/game/ChallengeClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Friend Challenge – Share a Middle Word Game Link",
  description:
    "Create a spoiler-free Middle Word Friend Challenge link and send it to a friend. Both players solve the exact same Middle Word Game puzzle and compare guesses, hints, and speed.",
  alternates: { canonical: "/challenge" },
};

const CHALLENGE_FAQS: FaqItem[] = [
  {
    question: "Does a Friend Challenge link reveal the hidden word in the URL?",
    answer:
      "Never. The Friend Challenge link encodes only a deterministic puzzle seed, difficulty tier, dictionary version, and optional challenger score—never the target word itself.",
  },
  {
    question: "How is the winner decided in a Middle Word Friend Challenge?",
    answer:
      "Both players solve the exact same Middle Word Game boundaries and hidden word. Results are compared in order: solved vs. missed, fewer guesses, fewer hints used, and faster completion time.",
  },
  {
    question: "Do we need to be online at the same time to play Friend Challenge?",
    answer:
      "No. Friend Challenge is completely asynchronous—finish your round whenever you like, copy your challenge link, and let your friend play on their own schedule.",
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
      name: "Friend Challenge",
      item: "https://middlewordgame.win/challenge",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: CHALLENGE_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function ChallengePage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Challenge Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Friend Challenge<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Play a seeded puzzle and send a spoiler-free link so friends face the exact same
                word and boundaries.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#4A6359]">
                Match
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#267653]">
                1 vs 1
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                seeded
              </span>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="rounded-3xl border border-[#D5E1DA] bg-[#F3F6F4] p-8 text-center text-sm text-[#4A6359]">
                Loading Friend Challenge…
              </div>
            }
          >
            <ChallengeClient />
          </Suspense>
        </div>
      </section>

      {/* 01 / HEAD-TO-HEAD RULES */}
      <section
        aria-labelledby="sec-challenge-how"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Head-to-Head —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-challenge-how"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Same word, same boundaries—no accounts needed.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Pick Easy, Classic, or Hard, play a seeded{" "}
              <strong className="text-[#172D24]">Middle Word Game</strong> board, and copy your
              Friend Challenge link. When your friend opens it, our deterministic generator
              recreates the identical boundaries and hidden word from our <code>v1</code> dictionary
              so you can compare guesses, hints, and speed fairly.
            </p>

            <div className="mt-7 rounded-2xl border border-[#D5E1DA] bg-white p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                Tie-breaker ranking order
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-base text-[#4A6359]">
                <li>Solved puzzle beats a missed board</li>
                <li>Fewer total guesses wins</li>
                <li>Fewer hints used breaks guess ties</li>
                <li>Faster solve time breaks any remaining tie</li>
              </ol>
              <p className="mt-4 text-sm text-[#4A6359]">
                Want to compare today&apos;s global board instead? Play{" "}
                <Link
                  href="/"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  Today&apos;s Daily Middle Word Game
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / FAQ */}
      <section
        aria-labelledby="sec-challenge-faq"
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
              id="sec-challenge-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Friend Challenge questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={CHALLENGE_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/challenge" tone="surface" />
    </>
  );
}
