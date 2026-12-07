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

const SECONDARY_MODES = [
  {
    href: "/archive",
    eyebrow: "Past UTC Puzzles",
    title: "Daily Archive",
    description:
      "Replay any published MiddleWordGame.win daily puzzle by date with separate stats that never alter your live streak.",
    cta: "Browse Archive",
  },
  {
    href: "/timed",
    eyebrow: "60s · 120s · 180s",
    title: "Time Attack",
    description:
      "Race an absolute countdown clock on Classic word ranges and log your fastest solve time per duration.",
    cta: "Start Time Attack",
  },
  {
    href: "/challenge",
    eyebrow: "Head-to-Head Link",
    title: "Friend Challenge",
    description:
      "Send a spoiler-free seeded URL so a friend faces the exact same boundaries and compares guesses, hints, and speed.",
    cta: "Create Challenge",
  },
];

const COMPANION_TOOLS = [
  {
    href: "/solver",
    eyebrow: "Filter Tool",
    title: "Middle Word Solver",
    description: "List sorted words between two boundaries and spot the median midpoint guess.",
    cta: "Open Solver",
  },
  {
    href: "/hints",
    eyebrow: "Spoiler-Safe",
    title: "Today's Hints",
    description: "Reveal progressive clues for today's Daily Middle Word Game one step at a time.",
    cta: "View Hints",
  },
  {
    href: "/answers",
    eyebrow: "Daily Solutions",
    title: "Today's Answer",
    description: "Check today's spoiler-protected MiddleWordGame.win answer and recent past days.",
    cta: "View Answers",
  },
  {
    href: "/creator",
    eyebrow: "9:16 Vertical",
    title: "Creator Mode",
    description: "Distraction-free vertical layout with oversized text for TikTok & Shorts clips.",
    cta: "Launch Studio",
  },
];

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
    note: "Only 4 dictionary entries away—the hidden word sits immediately before atlas.",
  },
  {
    step: 3,
    guess: "asleep",
    distance: "1 word away",
    direction: "later" as const,
    windowAfter: "asleep → atlas",
    note: "Locked onto the 'as-' prefix with a distance of just 1 dictionary entry.",
  },
  {
    step: 4,
    guess: "aspect",
    distance: "Exact match",
    direction: "exact" as const,
    windowAfter: "Solved in 4/10 guesses",
    note: "Hidden word solved through pure alphabetical deduction—zero hints needed.",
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
    timer: "00:00 UTC reset",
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
    bestFor: "Binary-search experts & wide vocabularies",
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

      {/* =========================================================
          CHAPTER 0: CLEAN PLAY WORKSPACE (Pure white, zero clutter)
         ========================================================= */}
      <section className="bg-white pb-16 pt-6 sm:pb-20 sm:pt-8">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="mx-auto max-w-[580px] text-center">
            <h1 className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[40px]">
              Middle Word Game
            </h1>
            <p className="mt-2 text-sm text-[#4A6359] sm:text-base">
              Guess the hidden English word between two alphabetical boundaries. Free Daily &amp;
              Unlimited play—no sign-up.
            </p>
          </div>

          <div className="mt-5">
            <MiddleWordBoard mode="daily" />
          </div>

          {/* Single restrained trust anchor line (replaces repetitive pill clutter) */}
          <p className="mx-auto mt-6 max-w-[580px] text-center text-xs font-medium tracking-wide text-[#4A6359]">
            79,576 Licensed English Words &nbsp;·&nbsp; 365 Original Daily Puzzles &nbsp;·&nbsp;
            00:00 UTC Reset &nbsp;·&nbsp; 100% Free
          </p>
        </div>
      </section>

      {/* =========================================================
          CHAPTER 01: PLAY MODES & TOOLS (Distinct #E9F0EC Band)
         ========================================================= */}
      <section
        aria-labelledby="chapter-modes"
        className="border-y border-[#D5E1DA] bg-[#E9F0EC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          {/* Chapter Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#C2D4CA] pb-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#267653]">
                01 · Play Modes &amp; Tools
              </p>
              <h2
                id="chapter-modes"
                className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#172D24] sm:text-3xl"
              >
                More Ways to Play Middle Word Game
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#4A6359]">
              Finished today&apos;s Daily Middle Word Game? Switch to endless rounds, past UTC
              archives, timed sprints, or head-to-head friend links.
            </p>
          </div>

          {/* Featured Primary Mode Card (High-Contrast Dark Forest Anchor) */}
          <div className="mt-8 rounded-2xl bg-[#172D24] p-6 text-white shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-block rounded-md bg-[#267653] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  Most Popular · Endless Play
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                  Middle Word Unlimited
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                  Generate unlimited fresh Middle Word Game puzzles on demand with 50-word repeat
                  avoidance. Pick Easy (30–80 words), Classic (100–300 words), or Hard (500–1,500
                  words, zero hints) with separate streak tracking.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href="/unlimited"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E5A447] px-6 text-sm font-bold text-[#172D24] transition hover:brightness-105"
                >
                  Play Unlimited →
                </Link>
                <div className="flex items-center gap-2">
                  <Link
                    href="/easy"
                    className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-4 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    Easy →
                  </Link>
                  <Link
                    href="/hard"
                    className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-4 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    Hard →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Uniform Secondary Play Mode Cards (Strict Repetition Principle) */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {SECONDARY_MODES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#267653] hover:shadow-sm"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                    {item.eyebrow}
                  </span>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">{item.description}</p>
                </div>
                <div className="mt-5">
                  <span className="inline-flex min-h-10 items-center rounded-xl border border-[#267653]/30 bg-[#E8F5EE] px-4 text-xs font-bold text-[#267653] transition group-hover:bg-[#267653] group-hover:text-white">
                    {item.cta} →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Difficulty & Mode Comparison Table (Grouped inside Chapter 01 — Explicit Clickable Pills) */}
          <div className="mt-10">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
              Difficulty &amp; Mode Comparison
            </h3>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Mode (Click to Play)</th>
                    <th className="px-4 py-3.5">Candidate Range</th>
                    <th className="px-4 py-3.5">Guesses</th>
                    <th className="px-4 py-3.5">Hints</th>
                    <th className="px-4 py-3.5">Timer</th>
                    <th className="px-4 py-3.5">Best For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {MODE_COMPARISON_ROWS.map((row) => (
                    <tr key={row.mode} className="transition hover:bg-[#F3F6F4]/70">
                      <td className="px-4 py-3">
                        <Link
                          href={row.href}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E8F5EE] px-2.5 py-1 text-xs font-bold text-[#267653] transition hover:bg-[#267653] hover:text-white"
                        >
                          <span>{row.mode}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#172D24]">
                        {row.range}
                      </td>
                      <td className="px-4 py-3 text-[#4A6359]">{row.guesses}</td>
                      <td className="px-4 py-3 text-[#4A6359]">{row.hints}</td>
                      <td className="px-4 py-3 text-[#4A6359]">{row.timer}</td>
                      <td className="px-4 py-3 text-[#4A6359]">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4 Uniform Companion Tool Cards (Consistent Row) */}
          <div className="mt-10">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
              Companion Tools &amp; Daily Helpers
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {COMPANION_TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col justify-between rounded-xl border border-[#D5E1DA] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#267653]"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A6359]">
                      {tool.eyebrow}
                    </span>
                    <h4 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24] group-hover:text-[#267653]">
                      {tool.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A6359]">
                      {tool.description}
                    </p>
                  </div>
                  <span className="mt-3.5 text-xs font-bold text-[#267653]">
                    {tool.cta} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CHAPTER 02: HOW IT WORKS + EDITORIAL (Clean White, No Box Nesting)
         ========================================================= */}
      <section aria-labelledby="chapter-how" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="border-b border-[#E5EDE8] pb-6">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#267653]">
              02 · Rules &amp; Walkthrough
            </p>
            <h2
              id="chapter-how"
              className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#172D24] sm:text-3xl"
            >
              How Middle Word Game Works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left 6 Cols: Clean Vertical Timeline (No grey-box-wrapping-white-boxes nesting!) */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  See How 4 Guesses Solve a Board
                </h3>
                <span className="rounded-lg bg-[#E9F0EC] px-3 py-1 font-mono text-xs font-bold text-[#172D24]">
                  Start: apple → banana
                </span>
              </div>

              <ol className="relative mt-6 space-y-6 border-l-2 border-[#D5E1DA] pl-6">
                {WORKED_EXAMPLE_STEPS.map((item) => (
                  <li key={item.step} className="relative">
                    <span
                      className={`absolute -left-[35px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${
                        item.direction === "exact" ? "bg-[#267653]" : "bg-[#172D24]"
                      }`}
                    >
                      {item.step}
                    </span>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                          {item.guess}
                        </span>
                        <span className="text-xs font-semibold text-[#4A6359]">
                          · {item.distance}
                        </span>
                      </div>

                      {item.direction === "exact" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#267653] px-2.5 py-0.5 text-xs font-bold text-white">
                          <IconCheck className="h-3.5 w-3.5" />
                          <span>Exact match</span>
                        </span>
                      ) : item.direction === "later" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF5FC] px-2.5 py-0.5 text-xs font-bold text-[#1D5694]">
                          <IconArrowDown className="h-3.5 w-3.5" />
                          <span>Answer is later</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF5E7] px-2.5 py-0.5 text-xs font-bold text-[#7A4B08]">
                          <IconArrowUp className="h-3.5 w-3.5" />
                          <span>Answer is earlier</span>
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">{item.note}</p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#267653]">
                      Window: {item.windowAfter}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Right 6 Cols: Crisp Left-Aligned Rules */}
            <div className="lg:col-span-6">
              <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                Three Simple Rules
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4A6359] sm:text-base">
                Middle Word Game is a fast, logical English word-guessing game built around strict
                A–Z dictionary order. Every puzzle opens with an{" "}
                <strong className="text-[#172D24]">Earlier Boundary</strong> and a{" "}
                <strong className="text-[#172D24]">Later Boundary</strong>, with one secret word
                hidden strictly between them.
              </p>

              <dl className="mt-6 space-y-5 border-t border-[#E5EDE8] pt-6">
                <div>
                  <dt className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                    1. Guess any valid English word inside the corridor
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                    Any word length is allowed as long as it appears in our 79,576-word dictionary
                    and falls strictly between the current boundaries. Typos or out-of-range words
                    never cost a guess.
                  </dd>
                </div>
                <div>
                  <dt className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                    2. Use direction &amp; distance to halve the range
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                    Each valid guess narrows either the top or bottom boundary and tells you the
                    exact number of dictionary entries separating you from the hidden word.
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

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/how-to-play"
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#267653] bg-white px-5 text-sm font-bold text-[#267653] transition hover:bg-[#267653] hover:text-white"
                >
                  Full Rules &amp; Examples →
                </Link>
                <Link
                  href="/strategy"
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
                >
                  Binary Search Strategy →
                </Link>
              </div>
            </div>
          </div>

          {/* Borderless Editorial Divider: vs Wordle/Contexto + E-E-A-T Dictionary Transparency */}
          <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[#E5EDE8] pt-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
                Why Players Love It
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                Middle Word Game vs. Wordle &amp; Contexto
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
                If you enjoy daily browser word games like Wordle, Contexto, or Semantle, Middle
                Word Game trains a completely different mental skill:{" "}
                <strong className="text-[#172D24]">alphabetical range deduction</strong>.
              </p>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4A6359]">
                <li>
                  <strong className="text-[#172D24]">No 5-letter restriction:</strong> Answers span
                  everyday English words of varying lengths, testing true vocabulary recall rather
                  than fixed-letter grids.
                </li>
                <li>
                  <strong className="text-[#172D24]">Deterministic feedback, not fuzzy AI:</strong>{" "}
                  Alphabetical order and dictionary index distance are 100% objective and
                  verifiable.
                </li>
                <li>
                  <strong className="text-[#172D24]">Quick 2-minute sessions:</strong> Plays
                  instantly on mobile or desktop with zero downloads—ideal for coffee breaks,
                  commuters, and ESL vocabulary warm-ups.
                </li>
              </ul>
            </div>

            <div className="lg:border-l lg:border-[#E5EDE8] lg:pl-10 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#267653]">
                Fair Play &amp; Word List
              </p>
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
                  className="text-sm font-bold text-[#267653] underline underline-offset-4"
                >
                  Read about our dictionary &amp; methodology →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CHAPTER 03: STRATEGY & FAQ (Strong #E9F0EC Closing Band)
         ========================================================= */}
      <section
        aria-labelledby="chapter-faq"
        className="-mb-16 border-t border-[#D5E1DA] bg-[#E9F0EC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="border-b border-[#C2D4CA] pb-6">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#267653]">
              03 · Strategy &amp; FAQ
            </p>
            <h2
              id="chapter-faq"
              className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#172D24] sm:text-3xl"
            >
              Middle Word Game FAQ &amp; Winning Tips
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* High-Contrast Dark Forest Strategy Anchor Card */}
            <div className="rounded-2xl bg-[#172D24] p-6 text-white shadow-sm lg:col-span-4">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#E5A447]">
                Play Smarter
              </span>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold">
                Quick Winning Strategy
              </h3>
              <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-white/85">
                <li>
                  <strong className="text-white">Split the middle first:</strong> Guessing near the
                  alphabetical center cuts 200 candidates down to ~100 in a single turn.
                </li>
                <li>
                  <strong className="text-white">Watch the distance jump:</strong> If your guess
                  lands only 8 words away, lock onto the exact same prefix and test common roots and
                  plurals.
                </li>
                <li>
                  <strong className="text-white">Save hints for tight windows:</strong> Word length
                  and opening letters become decisive once fewer than 40 candidates remain.
                </li>
              </ul>
              <div className="mt-6 flex flex-col gap-2.5">
                <Link
                  href="/strategy"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#E5A447] px-4 text-sm font-bold text-[#172D24] transition hover:brightness-105"
                >
                  Read Strategy Guide →
                </Link>
                <Link
                  href="/solver"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/30 px-4 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  Practice in Word Solver →
                </Link>
              </div>
            </div>

            {/* Clean White FAQ Accordion */}
            <div className="lg:col-span-8">
              <FaqAccordion items={HOME_FAQS} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
