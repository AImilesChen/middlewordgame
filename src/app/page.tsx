import type { Metadata } from "next";
import Link from "next/link";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Game – Play Free Daily & Unlimited",
  description:
    "Play Middle Word Game online for free. Guess the hidden word between two words in alphabetical order. Enjoy daily puzzles, unlimited games and fun word challenges.",
  alternates: {
    canonical: "/",
  },
};

const HOME_FAQS: FaqItem[] = [
  {
    question: "Is Middle Word Game completely free to play?",
    answer:
      "Yes. Both the Daily Challenge and Unlimited mode are 100% free to play in your browser with no downloads, no sign-up, and no paywalls.",
  },
  {
    question: "What does dictionary distance mean?",
    answer:
      "Distance is the exact number of entries separating your guess from the hidden word inside our sorted 79,576-word English dictionary—not letter similarity or meaning.",
  },
  {
    question: "Do invalid or out-of-range guesses cost a turn?",
    answer:
      "No. Empty inputs, misspelled words outside the dictionary, duplicates, and guesses outside the current alphabetical boundaries are blocked without deducting a guess.",
  },
  {
    question: "When does the Daily Challenge reset?",
    answer:
      "A new original Daily Middle Word unlocks globally every day at 00:00 UTC. Every player gets the exact same puzzle and dictionary version for that UTC date.",
  },
  {
    question: "Is this the official PZL Middle Word site?",
    answer:
      "No. MiddleWordGame.win is an independent word puzzle website with its own original daily puzzles, word list, and Unlimited difficulty tiers. We are not affiliated with PZL.",
  },
];

const WEB_APP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Middle Word Game",
  url: "https://middlewordgame.win",
  applicationCategory: "GameApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Find the hidden English word between two words in alphabetical order. Free to play daily or unlimited in your browser.",
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEB_APP_JSON_LD) }}
      />

      {/* Above-the-fold Game Area */}
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[580px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Game
          </h1>
          <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
            Find the hidden word in alphabetical order. Free to play daily or unlimited—no sign-up.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="daily" />
        </div>
      </section>

      {/* Unlimited Mode Callout (2+1 asymmetric editorial card) */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#D5E1DA] bg-[#172D24] p-6 text-white lg:col-span-2 sm:p-8">
            <span className="inline-block rounded-lg bg-[#267653] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Play Without Waiting
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
              Want more rounds? Try Middle Word Unlimited
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Pick Easy (30–80 words), Classic (100–300 words), or Hard (500–1,500 words, zero
              hints). Your Unlimited stats and streaks are tracked separately from the Daily board.
            </p>
            <div className="mt-5">
              <Link
                href="/unlimited"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E5A447] px-6 text-sm font-bold text-[#172D24] transition hover:bg-[#EDA94C]"
              >
                Play Unlimited Mode — Free
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                Daily vs. Unlimited
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#4A6359]">
                <li>
                  <strong className="text-[#172D24]">Daily Challenge:</strong> 1 shared Classic
                  puzzle every day at 00:00 UTC with 10 guesses and 2 optional hints.
                </li>
                <li>
                  <strong className="text-[#172D24]">Unlimited Mode:</strong> Fresh puzzles on
                  demand across 3 difficulty levels with smart repeat avoidance.
                </li>
              </ul>
            </div>
            <Link
              href="/how-to-play"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#267653] bg-white px-4 text-sm font-semibold text-[#267653] transition hover:bg-[#267653] hover:text-white"
            >
              Read Full Rules
            </Link>
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24] sm:text-3xl">
          How Middle Word Works in 3 Steps
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#267653] font-[family-name:var(--font-display)] text-base font-bold text-white">
              1
            </span>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
              Check the Two Boundaries
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              Every board starts with an earlier word and a later word in strict A–Z dictionary
              order. The hidden target sits somewhere between them.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#387AC1] font-[family-name:var(--font-display)] text-base font-bold text-white">
              2
            </span>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
              Guess &amp; Read the Distance
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              Type any valid English word inside the interval. You immediately see how many
              dictionary entries away you are and whether the answer is earlier or later.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5A447] font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
              3
            </span>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
              Narrow Down &amp; Share
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              Each guess shrinks the alphabetical window. Find the hidden word before your turns run
              out and copy your spoiler-free score grid.
            </p>
          </div>
        </div>
      </section>

      {/* Strategy Snapshot + FAQ */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                Quick Winning Strategy
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A6359]">
                <li>
                  <strong className="text-[#172D24]">Split the middle first:</strong> Guessing near
                  the center cuts 200 candidates down to ~100 in a single move.
                </li>
                <li>
                  <strong className="text-[#172D24]">Watch the distance number:</strong> If your
                  guess is only 8 words away, stay on the exact same prefix and test common root
                  words and inflections.
                </li>
                <li>
                  <strong className="text-[#172D24]">Save hints for tight windows:</strong> Word
                  length and opening letters are most powerful once fewer than 40 words remain.
                </li>
              </ul>
              <div className="mt-5">
                <Link
                  href="/strategy"
                  className="inline-flex min-h-11 items-center font-semibold text-[#267653] underline underline-offset-4 hover:text-[#1D5D41]"
                >
                  Read the full Strategy Guide →
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4">
              <FaqAccordion items={HOME_FAQS} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
