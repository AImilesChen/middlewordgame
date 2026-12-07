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

      {/* Above-the-fold Unlimited Game Board */}
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[600px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Unlimited
          </h1>
          <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
            Play endless Middle Word Game puzzles on Easy, Classic, or Hard—zero daily wait,
            instant new rounds, and separate local streak tracking.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="unlimited" />
        </div>

        {/* Compact Trust & Mode Strip */}
        <div className="mx-auto mt-6 max-w-[740px] rounded-2xl border border-[#E5EDE8] bg-[#F3F6F4] px-4 py-3.5 text-center">
          <p className="text-xs font-semibold tracking-wide text-[#4A6359]">
            Endless Rounds · 3 Difficulty Tiers · 50-Word Repeat Avoidance · Separate Local Stats
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {[
              { href: "/", label: "Daily Challenge" },
              { href: "/easy", label: "Easy Mode" },
              { href: "/hard", label: "Hard Mode" },
              { href: "/timed", label: "Time Attack" },
              { href: "/archive", label: "Daily Archive" },
              { href: "/challenge", label: "Friend Challenge" },
              { href: "/solver", label: "Word Solver" },
            ].map((pill) => (
              <Link
                key={pill.href}
                href={pill.href}
                className="inline-flex min-h-8 items-center rounded-lg border border-[#D5E1DA] bg-white px-3 text-xs font-semibold text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
              >
                {pill.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Difficulty Comparison Table */}
      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12 sm:py-14">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Three Difficulty Tiers
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24] sm:text-3xl">
              Choose Your Middle Word Unlimited Difficulty
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Every Middle Word Unlimited round generates a validated English puzzle from our
              79,576-word dictionary and automatically avoids your last 50 played targets.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4]/70 text-xs font-bold uppercase tracking-wider text-[#172D24]">
                  <th className="px-4 py-3.5">Difficulty</th>
                  <th className="px-4 py-3.5">Starting Window</th>
                  <th className="px-4 py-3.5">Guesses</th>
                  <th className="px-4 py-3.5">Free Hints</th>
                  <th className="px-4 py-3.5">Answer Vocabulary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDE8]">
                {(["easy", "classic", "hard"] as const).map((key) => {
                  const cfg = DIFFICULTY_CONFIGS[key];
                  const tierHref =
                    key === "easy" ? "/easy" : key === "hard" ? "/hard" : "/unlimited";
                  return (
                    <tr key={key} className="text-[#172D24] transition hover:bg-[#F3F6F4]/50">
                      <td className="px-4 py-3.5 font-bold">
                        <Link
                          href={tierHref}
                          className="text-[#267653] underline-offset-4 hover:underline"
                        >
                          {cfg.label}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold tabular-nums">
                        {cfg.minCandidates}–{cfg.maxCandidates} words
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#4A6359]">
                        {cfg.maxGuesses} guesses
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#4A6359]">
                        {cfg.maxHints === 0 ? "0 (No hints)" : `${cfg.maxHints} hints`}
                      </td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{cfg.poolDescription}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Asymmetric Editorial Section: Why Play Unlimited + Tier Tips */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 sm:p-7 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Why Play Endless Mode
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Master the Middle Word Game Without Waiting for Midnight
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              The Daily Middle Word Game resets once every 24 hours at 00:00 UTC, which is great for
              comparing scores with friends—but when you want to sharpen your alphabetical instincts,
              one board a day is never enough. <strong className="text-[#172D24]">Middle Word Unlimited</strong>{" "}
              gives you instant, back-to-back puzzles using the exact same dictionary engine,
              distance rules, and error protection.
            </p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4A6359]">
              <li>
                <strong className="text-[#172D24]">Smart repeat avoidance:</strong> New Unlimited
                boards filter out your 50 most recent hidden words so back-to-back sessions stay
                varied.
              </li>
              <li>
                <strong className="text-[#172D24]">Independent stats &amp; streaks:</strong> Track
                your Unlimited win rate, average guesses, and fastest solve time per difficulty in
                the Stats panel without risking your Daily Challenge streak.
              </li>
              <li>
                <strong className="text-[#172D24]">Seamless mode switching:</strong> Leave an
                in-progress Unlimited board anytime to play{" "}
                <Link href="/" className="font-semibold text-[#267653] underline">
                  Today&apos;s Daily Middle Word Game
                </Link>{" "}
                or{" "}
                <Link href="/timed" className="font-semibold text-[#267653] underline">
                  Time Attack
                </Link>
                —your board and timer restore right where you left off.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 sm:p-7 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Practice Routine
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Unlimited Tips by Tier
            </h2>
            <dl className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#4A6359]">
              <div>
                <dt className="font-bold text-[#172D24]">Easy (Warm-Up)</dt>
                <dd className="mt-0.5">
                  Try solving without clicking any hints. Aim for 3–5 guesses by picking everyday
                  midpoint words right between the boundaries.
                </dd>
              </div>
              <div>
                <dt className="font-bold text-[#172D24]">Classic (Daily Trainer)</dt>
                <dd className="mt-0.5">
                  Matches the exact 100–300 word window of the Daily Middle Word Game. Focus on
                  reading dictionary distance jumps after guess 2.
                </dd>
              </div>
              <div>
                <dt className="font-bold text-[#172D24]">Hard (Binary-Search Challenge)</dt>
                <dd className="mt-0.5">
                  With up to 1,500 candidates and zero hints, disciplined midpoint splits are
                  essential. Pair tricky boards with our{" "}
                  <Link href="/strategy" className="font-semibold text-[#267653] underline">
                    Strategy Guide
                  </Link>{" "}
                  to improve your win rate.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Unlimited FAQ */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Middle Word Unlimited FAQ
          </h2>
          <p className="mt-1.5 text-sm text-[#4A6359]">
            Common questions about unlimited rounds, difficulty ranges, and streak tracking in the
            Middle Word Game.
          </p>
          <div className="mt-4">
            <FaqAccordion items={UNLIMITED_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/unlimited" />
    </>
  );
}
