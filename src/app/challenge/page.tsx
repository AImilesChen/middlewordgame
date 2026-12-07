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
            Middle Word Friend Challenge
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Play a seeded Middle Word Game puzzle and share a spoiler-free Friend Challenge link so
            friends face the exact same word and boundaries—no accounts or live rooms required.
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

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Head-to-Head Play
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              How Middle Word Friend Challenge Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Pick Easy, Classic, or Hard, play a seeded <strong className="text-[#172D24]">Middle Word Game</strong>{" "}
              board, and copy your Friend Challenge link. When your friend opens it, our
              deterministic generator recreates the identical boundaries and hidden word from our{" "}
              <code>v1</code> dictionary so you can compare guesses, hints, and speed fairly.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Tie-Breaker Order
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              How Winners Are Ranked
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-[#4A6359]">
              <li>Solved the puzzle beats a missed board</li>
              <li>Fewer total guesses wins</li>
              <li>Fewer hints used breaks guess ties</li>
              <li>Faster solve time breaks remaining ties</li>
            </ol>
            <p className="mt-3 text-xs text-[#4A6359]">
              Want to share a daily score instead? Play{" "}
              <Link href="/" className="font-semibold text-[#267653] underline">
                Today&apos;s Daily Middle Word Game
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Friend Challenge FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={CHALLENGE_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/challenge" />
    </div>
  );
}
