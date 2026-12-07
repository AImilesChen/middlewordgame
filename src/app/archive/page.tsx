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
        <div className="mx-auto max-w-[740px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Archive
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Replay any previous Middle Word Game daily puzzle by UTC date. Middle Word Archive
            completions save locally and never overwrite your live Daily Challenge streak.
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

      {/* Editorial Guide + FAQ */}
      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              How the Archive Works
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Replay Past Middle Word Game Puzzles Anytime
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Our <strong className="text-[#172D24]">Middle Word Archive</strong> preserves every
              published Daily Middle Word Game board in chronological UTC order. Each archived date
              keeps its exact original boundaries, hidden answer, and dictionary version so friends
              can compare past boards fairly days or weeks later.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Completion badges automatically track whether you won, missed, or left a date in
              progress on this device. Want endless random rounds instead of dated dailies? Jump
              into{" "}
              <Link href="/unlimited" className="font-semibold text-[#267653] underline">
                Middle Word Unlimited
              </Link>{" "}
              or race the clock in{" "}
              <Link href="/timed" className="font-semibold text-[#267653] underline">
                Time Attack
              </Link>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Archive Highlights
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Built for Fair Replay
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#4A6359]">
              <li>
                <strong className="text-[#172D24]">Frozen puzzles:</strong> Historical dates never
                drift when new words are added in future dictionary versions.
              </li>
              <li>
                <strong className="text-[#172D24]">Separate Archive stats:</strong> View your
                Archive win rate and guess distribution inside the Stats modal.
              </li>
              <li>
                <strong className="text-[#172D24]">Direct date links:</strong> Share a past date
                URL like <code>/archive?date=2026-12-01</code> to replay the same board together.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Middle Word Archive FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={ARCHIVE_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/archive" />
    </div>
  );
}
