import type { Metadata } from "next";
import Link from "next/link";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";
import { DIFFICULTY_CONFIGS } from "@/lib/types";

export const metadata: Metadata = {
  title: "Middle Word Unlimited – Free Endless Middle Word Game",
  description:
    "Play Middle Word Unlimited online for free with no daily wait. Enjoy endless Middle Word Game rounds across Easy, Classic, and Hard difficulty tiers with separate streak tracking.",
  alternates: {
    canonical: "/unlimited",
  },
};

const UNLIMITED_FAQS: FaqItem[] = [
  {
    question: "How is Middle Word Unlimited different from the Daily Middle Word Game?",
    answer:
      "The Daily Middle Word Game gives everyone worldwide one shared Classic puzzle each UTC day. Middle Word Unlimited lets you generate endless fresh puzzles immediately across Easy, Classic, and Hard tiers, with separate streaks and statistics.",
  },
  {
    question: "Will Middle Word Unlimited repeat the same hidden words?",
    answer:
      "Each Unlimited round tracks your last 50 played targets locally in your browser and excludes them when generating a new board, keeping endless practice fresh across our curated English answer pools.",
  },
  {
    question: "Does playing Middle Word Unlimited affect my Daily streak?",
    answer:
      "No. Unlimited games, streaks, best times, and guess distributions are stored completely separately from your Daily Challenge and Daily Archive stats.",
  },
  {
    question: "Which difficulty should I pick in Middle Word Unlimited?",
    answer:
      "Start with Easy (30–80 words, 12 guesses, 3 hints) to learn alphabetical binary search, switch to Classic (100–300 words, 10 guesses, 2 hints) to match Daily Challenge difficulty, or test yourself on Hard (500–1,500 words, 10 guesses, zero hints).",
  },
  {
    question: "Can I play Middle Word Game Unlimited on mobile with no download?",
    answer:
      "Yes. Middle Word Unlimited runs directly in any mobile or desktop browser with zero sign-up, zero downloads, and automatic local progress saving.",
  },
];

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Middle Word Game",
      item: "https://middlewordgame.win/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Middle Word Unlimited",
      item: "https://middlewordgame.win/unlimited",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: UNLIMITED_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function UnlimitedPage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Spacious Unlimited Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Unlimited<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Endless puzzles across Easy, Classic, and Hard—zero daily wait and separate streak
                tracking.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#4A6359]">
                Endless
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#267653]">
                3
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                tiers
              </span>
            </div>
          </div>

          <MiddleWordBoard mode="unlimited" />
        </div>
      </section>

      {/* 01 / DIFFICULTY TIERS */}
      <section
        aria-labelledby="sec-tiers"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Difficulty Tiers —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-tiers"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Three difficulty levels, zero wait between rounds.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Every <strong className="text-[#172D24]">Middle Word Unlimited</strong> round
              generates a validated English puzzle from our 79,576-word dictionary and automatically
              excludes your last 50 played targets so practice never feels repetitive.
            </p>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4]/70 text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Difficulty</th>
                    <th className="px-4 py-3.5">Starting Window</th>
                    <th className="px-4 py-3.5">Guesses</th>
                    <th className="px-4 py-3.5">Free Hints</th>
                    <th className="px-4 py-3.5">Vocabulary Pool</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {(["easy", "classic", "hard"] as const).map((key) => {
                    const cfg = DIFFICULTY_CONFIGS[key];
                    const tierHref =
                      key === "easy" ? "/easy" : key === "hard" ? "/hard" : "/unlimited";
                    return (
                      <tr key={key} className="text-[#172D24] transition hover:bg-[#F3F6F4]/50">
                        <td className="px-4 py-4 font-bold">
                          <Link
                            href={tierHref}
                            className="text-[#267653] underline-offset-4 hover:underline"
                          >
                            {cfg.label}
                          </Link>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs font-semibold tabular-nums sm:text-sm">
                          {cfg.minCandidates}–{cfg.maxCandidates} words
                        </td>
                        <td className="px-4 py-4 tabular-nums text-[#4A6359]">
                          {cfg.maxGuesses}
                        </td>
                        <td className="px-4 py-4 tabular-nums text-[#4A6359]">
                          {cfg.maxHints === 0 ? "0 (No hints)" : `${cfg.maxHints} hints`}
                        </td>
                        <td className="px-4 py-4 text-[#4A6359]">{cfg.poolDescription}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / WHY PLAY UNLIMITED */}
      <section
        aria-labelledby="sec-why-unlimited"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Why Unlimited —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-why-unlimited"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Sharpen your alphabetical instincts without waiting for midnight.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              The Daily Middle Word Game resets once every 24 hours at 00:00 UTC so players
              worldwide share one fair board. When you want to practice binary-search splits back to
              back, <strong className="text-[#172D24]">Middle Word Unlimited</strong> uses the exact
              same dictionary engine, distance rules, and typo protection—with zero cooldown.
            </p>

            <div className="mt-7 space-y-5">
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  50-word repeat avoidance
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-[#4A6359]">
                  Every new Unlimited board checks your 50 most recent solved words in local storage
                  and excludes them automatically so consecutive sessions stay fresh.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Independent streaks &amp; stats
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-[#4A6359]">
                  Your Unlimited win rate, streak, and fastest solves are tracked separately from{" "}
                  <Link href="/" className="font-semibold text-[#267653] underline underline-offset-4">
                    Today&apos;s Daily Challenge
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/archive"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Daily Archive
                  </Link>
                  —experiment freely without risking your daily streak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / TIER PLAYBOOK */}
      <section
        aria-labelledby="sec-playbook"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Tier Playbook —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-playbook"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              How to train across Easy, Classic, and Hard.
            </h2>

            <dl className="mt-6 space-y-6">
              <div className="border-l-2 border-[#267653] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Easy — Warm-Up (30–80 words)
                </dt>
                <dd className="mt-1.5 text-base leading-relaxed text-[#4A6359]">
                  Try solving without clicking hints. Two centered guesses usually drop the corridor
                  below 10 words, letting you finish in 4–5 turns.
                </dd>
              </div>

              <div className="border-l-2 border-[#387AC1] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Classic — Daily Trainer (100–300 words)
                </dt>
                <dd className="mt-1.5 text-base leading-relaxed text-[#4A6359]">
                  Matches the exact rules of the Daily Middle Word Game. Focus on reading dictionary
                  distance jumps after guess 2 to lock onto the right prefix early.
                </dd>
              </div>

              <div className="border-l-2 border-[#E5A447] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Hard — Binary-Search Test (500–1,500 words, 0 hints)
                </dt>
                <dd className="mt-1.5 text-base leading-relaxed text-[#4A6359]">
                  With up to 1,500 candidates and zero hints, disciplined midpoint splits are
                  essential. Pair tough sessions with our{" "}
                  <Link
                    href="/strategy"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Strategy Guide
                  </Link>{" "}
                  or{" "}
                  <Link
                    href="/solver"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Word Solver
                  </Link>{" "}
                  to calibrate your splits.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 04 / FAQ */}
      <section
        aria-labelledby="sec-unlimited-faq"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              04 / FAQ —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-unlimited-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Unlimited mode questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={UNLIMITED_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/unlimited" tone="surface" />
    </>
  );
}
