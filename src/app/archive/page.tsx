import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArchiveClient } from "@/components/game/ArchiveClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Archive – Play Past Daily Middle Word Game Puzzles",
  description:
    "Browse the Middle Word Archive to replay past Middle Word Game daily puzzles by UTC date. Original frozen dictionary puzzles with separate archive progress and stats.",
  alternates: { canonical: "/archive" },
};

const ARCHIVE_FAQS: FaqItem[] = [
  {
    question: "Does playing the Middle Word Archive change my live Daily streak?",
    answer:
      "No. Every round played in the Middle Word Archive is stored under its own archive stats bucket so catching up on missed days never breaks or alters your active Daily Middle Word Game streak.",
  },
  {
    question: "Why are future dates locked in the Middle Word Archive?",
    answer:
      "Daily Middle Word Game puzzles unlock globally at 00:00 UTC. Future puzzles remain locked until their release day so every player experiences the daily board at the same time.",
  },
  {
    question: "Do past archive puzzles use the same dictionary and rules?",
    answer:
      "Yes. Every Middle Word Archive board loads its original frozen dictionary version (v1, 79,576 English words), Classic 100–300 word window, 10 guesses, and 2 optional hints.",
  },
  {
    question: "Can I check hints or answers for past Middle Word Game dates?",
    answer:
      "Yes. Visit our spoiler-protected Daily Answers page (/answers) to review recent past MiddleWordGame.win solutions, or use the Middle Word Solver (/solver) to practice narrowing boundaries.",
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
      name: "Middle Word Archive",
      item: "https://middlewordgame.win/archive",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ARCHIVE_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function ArchivePage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Archive Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Archive<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Replay any published Daily Middle Word Game puzzle by UTC date without altering your
                live streak.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#4A6359]">
                Past
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#267653]">
                UTC
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                boards
              </span>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="rounded-3xl border border-[#D5E1DA] bg-[#F3F6F4] p-8 text-center text-sm text-[#4A6359]">
                Loading Middle Word Archive…
              </div>
            }
          >
            <ArchiveClient />
          </Suspense>
        </div>
      </section>

      {/* 01 / HOW THE ARCHIVE WORKS */}
      <section
        aria-labelledby="sec-archive-how"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / How It Works —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-archive-how"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Replay past daily puzzles anytime, with frozen fairness.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Our <strong className="text-[#172D24]">Middle Word Archive</strong> preserves every
              published Daily Middle Word Game board in chronological UTC order. Each archived date
              keeps its exact original boundaries, hidden answer, and dictionary version so friends
              can compare past boards fairly days or weeks later.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Frozen dictionary
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Historical dates stay locked to their original v1 word list so past boards never
                  drift.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Separate stats
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Track your Archive win rate and guess distribution without affecting your live
                  Daily streak.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Direct date URLs
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Share any past date link like <code>/archive?date=2026-12-01</code> to replay with
                  friends.
                </p>
              </div>
            </div>

            <p className="mt-6 text-base leading-relaxed text-[#4A6359]">
              Want endless random rounds instead of dated dailies? Jump into{" "}
              <Link
                href="/unlimited"
                className="font-semibold text-[#267653] underline underline-offset-4"
              >
                Middle Word Unlimited
              </Link>{" "}
              or race the clock in{" "}
              <Link
                href="/timed"
                className="font-semibold text-[#267653] underline underline-offset-4"
              >
                Time Attack
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* 02 / FAQ */}
      <section
        aria-labelledby="sec-archive-faq"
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
              id="sec-archive-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Archive questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={ARCHIVE_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/archive" tone="surface" />
    </>
  );
}
