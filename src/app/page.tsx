import type { Metadata } from "next";
import Link from "next/link";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";
import { IconArrowDown, IconArrowUp, IconCheck } from "@/components/game/Icons";

export const metadata: Metadata = {
  title: "Middle Word Game – Play Free Daily & Unlimited",
  description:
    "Play Middle Word Game online for free. Guess the hidden English word between two words in alphabetical order. Enjoy Daily puzzles, Unlimited tiers, Archive, Time Attack, Friend Challenge, and Word Solver.",
  alternates: {
    canonical: "/",
  },
};

const HOME_FAQS: FaqItem[] = [
  {
    question: "Is Middle Word Game completely free to play?",
    answer:
      "Yes. Daily Challenge, Unlimited (Easy, Classic, Hard), Daily Archive, Time Attack, Friend Challenge, Creator Mode, and the Word Solver are 100% free in your browser with no downloads, no sign-up, and no paywalls.",
  },
  {
    question: "What does dictionary distance mean in Middle Word?",
    answer:
      "Dictionary distance is the exact number of word entries separating your guess from the hidden answer inside our sorted 79,576-word English dictionary (version v1). It measures strict A–Z alphabetical distance, not spelling similarity or meaning.",
  },
  {
    question: "How is Middle Word different from Wordle or Contexto?",
    answer:
      "Wordle tests letter placement inside fixed 5-letter words, and Contexto ranks guesses by AI semantic similarity. Middle Word is a pure alphabetical binary-search game: any valid English word length is allowed, and every guess gives deterministic alphabetical direction and exact dictionary distance.",
  },
  {
    question: "Do invalid, duplicate, or out-of-range guesses cost a turn?",
    answer:
      "No. Empty inputs, misspelled words outside the dictionary, repeated guesses, and words outside your current earlier/later boundaries are blocked automatically without deducting a guess.",
  },
  {
    question: "When does the Daily Challenge reset?",
    answer:
      "A new original Daily Middle Word unlocks globally every day at 00:00 UTC. Every player on every device receives the exact same frozen puzzle and dictionary version for that UTC date.",
  },
  {
    question: "Can I play past Daily Middle Word puzzles?",
    answer:
      "Yes. Visit the Daily Archive (/archive) to browse and replay previously published UTC daily puzzles. Archive completions are saved separately and never overwrite your live Daily Challenge streak.",
  },
  {
    question: "How do I challenge a friend to the exact same word?",
    answer:
      "Open Friend Challenge (/challenge), pick Easy, Classic, or Hard, and play a seeded round. Copy the generated spoiler-free link—it encodes the puzzle seed and your score without ever revealing the hidden answer.",
  },
  {
    question: "What is the best strategy to solve Classic puzzles in 5–6 guesses?",
    answer:
      "Use binary search: aim for the alphabetical midpoint between the earlier and later boundaries so every guess cuts the remaining candidate pool roughly in half. Once the distance drops below 20 words, stay on the same opening prefix and test common root words. Read our Strategy Guide (/strategy) or practice with the Word Solver (/solver).",
  },
  {
    question: "Is this the official PZL Middle Word site?",
    answer:
      "No. MiddleWordGame.win is an independent word puzzle website with its own original 365-day daily puzzle schedule, licensed SCOWL word list, Unlimited tiers, Time Attack, Archive, and Solver. We are not affiliated with PZL or any third-party game site.",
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
    "Find the hidden English word between two words in alphabetical order. Free to play Daily, Unlimited, Archive, Time Attack, and Friend Challenge in your browser.",
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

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
  ],
};

const WORKED_EXAMPLE_STEPS = [
  {
    step: 1,
    guess: "apricot",
    distance: "18 words away",
    direction: "later" as const,
    windowAfter: "apricot → banana",
    note: "Splits the opening range. Because the target is later, apricot becomes your new Earlier Boundary.",
  },
  {
    step: 2,
    guess: "atlas",
    distance: "4 words away",
    direction: "earlier" as const,
    windowAfter: "apricot → atlas",
    note: "Only 4 dictionary entries away! The target must sit right before atlas.",
  },
  {
    step: 3,
    guess: "asleep",
    distance: "1 word away",
    direction: "later" as const,
    windowAfter: "asleep → atlas",
    note: "Now locked onto the 'as-' prefix with a distance of just 1 dictionary entry.",
  },
  {
    step: 4,
    guess: "aspect",
    distance: "Exact match",
    direction: "exact" as const,
    windowAfter: "Solved in 4/10 guesses",
    note: "Hidden word found cleanly using pure alphabetical deduction—zero hints needed.",
  },
];

const MODE_COMPARISON_ROWS = [
  {
    mode: "Easy Mode",
    href: "/easy",
    range: "30–80 words",
    guesses: "12 guesses",
    hints: "3 hints",
    timer: "Untimed",
    bestFor: "Beginners, warm-ups & ESL vocabulary",
  },
  {
    mode: "Daily Challenge",
    href: "/",
    range: "100–300 words",
    guesses: "10 guesses",
    hints: "2 hints",
    timer: "Untimed (00:00 UTC)",
    bestFor: "One shared global puzzle & daily streaks",
  },
  {
    mode: "Unlimited Classic",
    href: "/unlimited",
    range: "100–300 words",
    guesses: "10 guesses",
    hints: "2 hints",
    timer: "Untimed",
    bestFor: "Endless practice with repeat avoidance",
  },
  {
    mode: "Hard Mode",
    href: "/hard",
    range: "500–1,500 words",
    guesses: "10 guesses",
    hints: "0 hints",
    timer: "Untimed",
    bestFor: "Binary-search experts & large vocabularies",
  },
  {
    mode: "Time Attack",
    href: "/timed",
    range: "100–300 words",
    guesses: "10 guesses",
    hints: "2 hints",
    timer: "60s / 120s / 180s",
    bestFor: "Speed-runners & high-pressure rounds",
  },
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEB_APP_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />

      {/* Above-the-fold Game Area (Game First, No Bloated SaaS Hero) */}
      <section className="mx-auto max-w-[1120px] px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-[600px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Game
          </h1>
          <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
            Guess the hidden English word between two alphabetical boundaries. Free Daily &amp;
            Unlimited play—no sign-up required.
          </p>
        </div>

        <div className="mt-5">
          <MiddleWordBoard mode="daily" />
        </div>

        {/* Compact Trust Anchor + Quick Mode Strip */}
        <div className="mx-auto mt-6 max-w-[760px] rounded-2xl border border-[#E5EDE8] bg-[#F3F6F4] px-4 py-3.5 text-center">
          <p className="text-xs font-semibold tracking-wide text-[#4A6359]">
            79,576 Licensed English Words · 365 Original Daily Puzzles · 00:00 UTC Reset · 100% Free
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {[
              { href: "/unlimited", label: "Unlimited" },
              { href: "/archive", label: "Daily Archive" },
              { href: "/timed", label: "Time Attack" },
              { href: "/challenge", label: "Friend Challenge" },
              { href: "/solver", label: "Word Solver" },
              { href: "/hints", label: "Today's Hints" },
              { href: "/answers", label: "Today's Answer" },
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

      {/* Section 1: Asymmetric Bento Hub — All Game Modes & Companion Tools */}
      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12 sm:py-16">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Every Way to Play
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#172D24] sm:text-3xl">
              More Ways to Play Middle Word Game
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Finished today&apos;s Daily Middle Word Game? Keep sharpening your alphabetical
              intuition across endless difficulty tiers, past UTC archives, timed sprints, and
              head-to-head friend links.
            </p>
          </div>

          {/* Bento Row 1: 2+1 Asymmetric */}
          <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-[#172D24] p-6 text-white sm:p-8 lg:col-span-7">
              <div>
                <span className="inline-block rounded-lg bg-[#267653] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  Most Popular
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                  Middle Word Unlimited
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                  Generate unlimited fresh puzzles on demand with smart repeat avoidance. Switch
                  freely between Easy (30–80 words), Classic (100–300 words), and Hard (500–1,500
                  words, zero hints) while keeping Unlimited stats separate from your Daily streak.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/unlimited"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E5A447] px-5 text-sm font-bold text-[#172D24] transition hover:brightness-105"
                >
                  Play Unlimited Mode →
                </Link>
                <Link
                  href="/easy"
                  className="inline-flex min-h-11 items-center rounded-xl border border-white/25 px-4 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  Easy Mode
                </Link>
                <Link
                  href="/hard"
                  className="inline-flex min-h-11 items-center rounded-xl border border-white/25 px-4 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  Hard Mode (No Hints)
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <Link
                href="/archive"
                className="group flex flex-1 flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-5 transition hover:border-[#267653]"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                    Past UTC Puzzles
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24] group-hover:text-[#267653]">
                    Daily Archive
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                    Missed yesterday&apos;s board? Replay any published MiddleWordGame.win daily
                    puzzle by date without touching your live streak.
                  </p>
                </div>
                <span className="mt-3 text-xs font-bold text-[#267653]">Browse Archive →</span>
              </Link>

              <Link
                href="/timed"
                className="group flex flex-1 flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-5 transition hover:border-[#267653]"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A4B08]">
                    60s · 120s · 180s
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24] group-hover:text-[#267653]">
                    Time Attack
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                    Race a strict countdown clock on Classic ranges and track your fastest wins per
                    time tier.
                  </p>
                </div>
                <span className="mt-3 text-xs font-bold text-[#267653]">Start Timed Round →</span>
              </Link>
            </div>
          </div>

          {/* Bento Row 2: 5 + 7 Asymmetric */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D5694]">
                  Asynchronous PvP
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  Friend Challenge
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Generate a seeded puzzle link so a friend faces the exact same boundaries and
                  hidden word, then compare guesses, hints, and solve time head-to-head—zero
                  spoilers in the URL.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/challenge"
                  className="inline-flex min-h-11 items-center rounded-xl bg-[#267653] px-4 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
                >
                  Create Challenge Link →
                </Link>
                <Link
                  href="/creator"
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-4 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
                >
                  9:16 Creator Mode
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <Link
                href="/solver"
                className="group flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-5 transition hover:border-[#267653]"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                    Alphabetical Filter Tool
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24] group-hover:text-[#267653]">
                    Middle Word Solver
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                    Enter two boundaries plus optional word length, starting letters, and exclusions
                    to list every matching word and its optimal midpoint guess.
                  </p>
                </div>
                <span className="mt-3 text-xs font-bold text-[#267653]">Open Solver →</span>
              </Link>

              <div className="flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A4B08]">
                    Synced With Our Daily
                  </span>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                    Daily Hints &amp; Answers
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                    Stuck on today&apos;s MiddleWordGame.win puzzle? Reveal progressive clues one
                    step at a time, or check the spoiler-protected answer.
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href="/hints"
                    className="inline-flex min-h-10 items-center rounded-xl border border-[#E5A447] bg-[#FEF5E7] px-3.5 text-xs font-bold text-[#7A4B08]"
                  >
                    Today&apos;s Hints
                  </Link>
                  <Link
                    href="/answers"
                    className="inline-flex min-h-10 items-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-3.5 text-xs font-bold text-[#172D24] hover:border-[#267653]"
                  >
                    Today&apos;s Answer
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Visual Worked Example + Rules (Asymmetric 7/5 Editorial Split) */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left 7 Cols: Visual 4-Step Game Walkthrough */}
          <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-7 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E1DA] pb-3.5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#267653]">
                  Worked Example
                </span>
                <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24] sm:text-2xl">
                  See How 4 Guesses Solve a Board
                </h2>
              </div>
              <span className="rounded-lg bg-white px-3 py-1 font-mono text-xs font-bold text-[#172D24]">
                Start: apple → banana
              </span>
            </div>

            <ol className="mt-4 space-y-3">
              {WORKED_EXAMPLE_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="rounded-xl border border-[#D5E1DA] bg-white p-3.5 sm:p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#172D24] text-xs font-bold text-white">
                        {item.step}
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                        {item.guess}
                      </span>
                      <span className="text-xs font-semibold text-[#4A6359]">
                        · {item.distance}
                      </span>
                    </div>

                    {item.direction === "exact" ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#267653] px-2.5 py-1 text-xs font-bold text-white">
                        <IconCheck className="h-3.5 w-3.5" />
                        <span>Exact match</span>
                      </span>
                    ) : item.direction === "later" ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-2.5 py-1 text-xs font-bold text-[#1D5694]">
                        <IconArrowDown className="h-3.5 w-3.5" />
                        <span>Answer is later</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-2.5 py-1 text-xs font-bold text-[#7A4B08]">
                        <IconArrowUp className="h-3.5 w-3.5" />
                        <span>Answer is earlier</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#4A6359] sm:text-sm">
                    {item.note}
                  </p>
                  <div className="mt-2 font-mono text-[11px] font-semibold text-[#267653]">
                    New window: {item.windowAfter}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Right 5 Cols: Rules Explained Clearly */}
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              How to Play
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#172D24] sm:text-3xl">
              How Middle Word Game Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Middle Word Game is a fast, logical English word-guessing game built around strict
              A–Z dictionary order. Every puzzle opens with an{" "}
              <strong className="text-[#172D24]">Earlier Boundary</strong> and a{" "}
              <strong className="text-[#172D24]">Later Boundary</strong>, with one secret word
              hidden strictly between them.
            </p>

            <dl className="mt-5 space-y-4 border-t border-[#E5EDE8] pt-5">
              <div>
                <dt className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  1. Guess any valid English word inside the corridor
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Any word length is allowed as long as it appears in our 79,576-word dictionary and
                  falls strictly between the current boundaries. Typos or out-of-range words never
                  cost a guess.
                </dd>
              </div>
              <div>
                <dt className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  2. Use direction &amp; distance to halve the range
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Each valid guess narrows either the top or bottom boundary and tells you the exact
                  number of dictionary entries separating you from the hidden word.
                </dd>
              </div>
              <div>
                <dt className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  3. Share spoiler-free grids or PNG score cards
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Copy your emoji direction trail (🟦 later · 🟨 earlier · 🟩 exact) or download a
                  1080×1080 score card without spoiling today&apos;s word for anyone else.
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/how-to-play"
                className="inline-flex min-h-11 items-center rounded-xl border border-[#267653] bg-white px-4 text-sm font-semibold text-[#267653] transition hover:bg-[#267653] hover:text-white"
              >
                Full Rules &amp; Examples
              </Link>
              <Link
                href="/strategy"
                className="inline-flex min-h-11 items-center font-semibold text-[#172D24] underline underline-offset-4 hover:text-[#267653]"
              >
                Binary Search Strategy →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Difficulty & Mode Comparison Table (Featured-Snippet Friendly) */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
            Mode Comparison
          </span>
          <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#172D24] sm:text-3xl">
            Choose Your Difficulty &amp; Word Range
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            Every tier calibrates the starting candidate window, vocabulary pool, guess limit, and
            hint budget so beginners and competitive players both get a fair challenge.
          </p>
        </div>

        <div className="mt-5 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Candidate Range</th>
                <th className="px-4 py-3.5">Max Guesses</th>
                <th className="px-4 py-3.5">Hints</th>
                <th className="px-4 py-3.5">Timer</th>
                <th className="px-4 py-3.5">Best For</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EDE8]">
              {MODE_COMPARISON_ROWS.map((row) => (
                <tr key={row.mode} className="transition hover:bg-[#F3F6F4]/60">
                  <td className="px-4 py-3.5 font-bold text-[#172D24]">
                    <Link
                      href={row.href}
                      className="text-[#267653] underline-offset-4 hover:underline"
                    >
                      {row.mode}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#172D24]">
                    {row.range}
                  </td>
                  <td className="px-4 py-3.5 text-[#4A6359]">{row.guesses}</td>
                  <td className="px-4 py-3.5 text-[#4A6359]">{row.hints}</td>
                  <td className="px-4 py-3.5 text-[#4A6359]">{row.timer}</td>
                  <td className="px-4 py-3.5 text-[#4A6359]">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Editorial Comparison (vs Wordle/Contexto) + E-E-A-T Dictionary Transparency */}
      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 sm:p-7 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Why Players Love It
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Middle Word Game vs. Wordle &amp; Contexto
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              If you enjoy daily browser word games like Wordle, Contexto, or Semantle, Middle Word
              Game adds a completely different mental skill: <strong className="text-[#172D24]">alphabetical range deduction</strong>.
            </p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4A6359]">
              <li>
                <strong className="text-[#172D24]">No 5-letter restriction:</strong> Answers span
                everyday English words of varying lengths, testing true vocabulary recall rather
                than fixed-letter grids.
              </li>
              <li>
                <strong className="text-[#172D24]">Deterministic feedback, not fuzzy AI:</strong>{" "}
                Unlike semantic games where &ldquo;closeness&rdquo; can feel unpredictable,
                alphabetical order and dictionary index distance are 100% objective and verifiable.
              </li>
              <li>
                <strong className="text-[#172D24]">Built for quick sessions &amp; classrooms:</strong>{" "}
                A typical Classic round takes 1–3 minutes on mobile or desktop with zero downloads,
                making it popular for coffee breaks, commuters, and English vocabulary warm-ups.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 sm:p-7 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Fair Play &amp; Word List
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Original Puzzles &amp; Licensed Dictionary
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              MiddleWordGame.win runs on a version-locked, openly attributed{" "}
              <strong className="text-[#172D24]">SCOWL English word list (v1)</strong> cleaned to{" "}
              <strong className="text-[#172D24]">79,576 lowercase a–z entries</strong>, with
              profanity filtered and separate difficulty pools curated for Easy (2,365 words),
              Classic (9,449 words), and Hard (10,168 words).
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Our 365-day Daily Challenge calendar is pre-generated and frozen so every player
              worldwide gets the identical puzzle on the same UTC date. MiddleWordGame.win is an
              independent site and is not affiliated with PZL or any third-party puzzle brand.
            </p>
            <div className="mt-4">
              <Link
                href="/about"
                className="text-sm font-semibold text-[#267653] underline underline-offset-4"
              >
                Read about our dictionary &amp; methodology →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Strategy Snapshot + Expanded FAQ */}
      <section className="mx-auto mt-14 max-w-[1120px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
                Play Smarter
              </span>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                Quick Winning Strategy
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A6359]">
                <li>
                  <strong className="text-[#172D24]">Split the middle first:</strong> Guessing near
                  the alphabetical center cuts 200 candidates down to ~100 in a single turn.
                </li>
                <li>
                  <strong className="text-[#172D24]">Watch the distance jump:</strong> If your guess
                  lands only 8 words away, lock onto the exact same prefix and test common roots and
                  plurals.
                </li>
                <li>
                  <strong className="text-[#172D24]">Save hints for tight windows:</strong> Word
                  length and opening letters become decisive once fewer than 40 candidates remain.
                </li>
              </ul>
              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href="/strategy"
                  className="inline-flex min-h-11 items-center font-semibold text-[#267653] underline underline-offset-4 hover:text-[#1D5D41]"
                >
                  Read the full Strategy Guide →
                </Link>
                <Link
                  href="/solver"
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-[#1D5694] underline underline-offset-4"
                >
                  Practice midpoints in Word Solver →
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Middle Word Game FAQ
            </h2>
            <p className="mt-1.5 text-sm text-[#4A6359]">
              Everything you need to know about Middle Word Game rules, dictionary distance, UTC
              daily resets, archives, and friend challenges.
            </p>
            <div className="mt-4">
              <FaqAccordion items={HOME_FAQS} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
