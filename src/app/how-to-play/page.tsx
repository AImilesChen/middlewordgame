import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowDown, IconArrowUp, IconCheck } from "@/components/game/Icons";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "How to Play Middle Word Game – Complete Rules, Examples & Tips",
  description:
    "Learn how to play Middle Word Game in 60 seconds. Clear alphabetical order rules, valid vs. out-of-range examples, dictionary distance feedback, hints, mode limits, and FAQs.",
  alternates: {
    canonical: "/how-to-play",
  },
};

const HOW_TO_PLAY_FAQS: FaqItem[] = [
  {
    question: "How is Middle Word Game different from Wordle or Contexto?",
    answer:
      "Wordle restricts guesses to 5-letter words based on letter positions, and Contexto ranks guesses by AI semantic meaning. Middle Word Game allows any valid English word length and relies 100% on strict A–Z alphabetical dictionary order and exact dictionary distance.",
  },
  {
    question: "Why did my guess say it comes alphabetically before or after a boundary?",
    answer:
      "Every guess is compared letter by letter from left to right—just like looking up words in a printed dictionary. If your boundaries are REVAMPS and REVOKED, your guess must start with rev- and fall between reva… and revo… (like review or reveal). A word like reach comes before revamps (a < v), so the board blocks it without costing a turn.",
  },
  {
    question: "Do typos, invalid words, or out-of-range guesses cost a guess?",
    answer:
      "No. Empty inputs, misspelled words outside our 79,576-word dictionary, repeated guesses, boundary words, and out-of-range words are automatically rejected without deducting a turn.",
  },
  {
    question: "What does the dictionary distance number mean?",
    answer:
      "Dictionary distance tells you the exact count of dictionary entries separating your guess from the hidden word inside our sorted v1 English word list. A distance of 1 means the hidden word sits immediately next to your guess in alphabetical order.",
  },
  {
    question: "Does using a hint cancel my win or break my streak?",
    answer:
      "No. Hints never cost a guess and a solved board still counts as a win toward your streak. The round is simply labeled Assisted on your result summary and spoiler-free score card.",
  },
  {
    question: "Can I keep playing after finishing today's Daily Middle Word?",
    answer:
      "Yes. Once you finish today's shared Daily puzzle (which resets at 00:00 UTC), switch to Unlimited Mode (/unlimited) for endless Easy, Classic, or Hard boards, replay past dates in the Daily Archive (/archive), or race the clock in Time Attack (/timed).",
  },
];

const WORKED_STEPS = [
  {
    step: 1,
    guess: "branch",
    distance: "31 words away",
    direction: "earlier" as const,
    windowAfter: "boy → branch",
    note: "Splits the 164-word corridor between boy and brawny. Because the hidden word comes earlier in the alphabet, branch becomes your new Later Boundary.",
  },
  {
    step: 2,
    guess: "braid",
    distance: "5 words away",
    direction: "later" as const,
    windowAfter: "braid → branch",
    note: "A huge jump—only 5 dictionary entries away! Now you know the hidden target sits right after braid on the brai- prefix.",
  },
  {
    step: 3,
    guess: "brains",
    distance: "Exact match",
    direction: "exact" as const,
    windowAfter: "Solved in 3/10 guesses",
    note: "Target word found in 3 turns with zero hints using pure alphabetical deduction.",
  },
];

const MODE_RULES_ROWS = [
  {
    mode: "Daily Challenge",
    href: "/",
    window: "100–300 words",
    guesses: "10",
    hints: "2 hints",
    timer: "Elapsed · 00:00 UTC reset",
  },
  {
    mode: "Easy Mode",
    href: "/easy",
    window: "30–80 words",
    guesses: "12",
    hints: "3 hints",
    timer: "Untimed · Endless",
  },
  {
    mode: "Unlimited Classic",
    href: "/unlimited",
    window: "100–300 words",
    guesses: "10",
    hints: "2 hints",
    timer: "Untimed · Endless",
  },
  {
    mode: "Hard Mode",
    href: "/hard",
    window: "500–1,500 words",
    guesses: "10",
    hints: "0 (No hints)",
    timer: "Untimed · Endless",
  },
  {
    mode: "Time Attack",
    href: "/timed",
    window: "100–300 words",
    guesses: "10",
    hints: "2 hints",
    timer: "60s / 120s / 180s countdown",
  },
  {
    mode: "Daily Archive",
    href: "/archive",
    window: "100–300 words",
    guesses: "10",
    hints: "2 hints",
    timer: "Past UTC dates · Separate stats",
  },
  {
    mode: "Friend Challenge",
    href: "/challenge",
    window: "Easy / Classic / Hard",
    guesses: "10–12",
    hints: "0–3 hints",
    timer: "Seeded 1v1 share link",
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
      name: "How to Play",
      item: "https://middlewordgame.win/how-to-play",
    },
  ],
};

const HOWTO_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Play Middle Word Game",
  description:
    "Solve the hidden English word between two alphabetical boundary words in 10 guesses using dictionary direction and distance feedback.",
  totalTime: "PT2M",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Read the earlier and later boundary words",
      text: "Check the top Earlier Boundary and bottom Later Boundary on the board. The hidden target word sits strictly between them in A–Z alphabetical order.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Guess a valid English word near the midpoint",
      text: "Type any valid English word of any length that falls alphabetically between the two boundaries and submit your guess.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Use direction and dictionary distance to tighten the corridor",
      text: "Follow the blue Answer is later or gold Answer is earlier arrow along with the exact dictionary word distance. Each valid guess automatically tightens one boundary.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Lock onto the hidden word and share spoiler-free",
      text: "Keep bisecting the remaining candidates until you hit Exact match, then download your 1080x1080 PNG score card or copy your emoji trail.",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOW_TO_PLAY_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function HowToPlayPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOWTO_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead aligned to 1040px */}
      <section className="bg-white pb-12 pt-6 sm:pb-16 sm:pt-10">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-[740px]">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
                Official Rules &amp; Walkthrough —
              </p>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[50px]">
                How to Play Middle Word Game<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[18px]">
                Learn the entire game in 60 seconds: start with two English boundary words, guess
                any valid word strictly between them in A–Z alphabetical order, and use direction
                plus dictionary distance to track down the hidden target before your turns run out.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#1D5D41]"
                >
                  Play Today&apos;s Daily Puzzle →
                </Link>
                <Link
                  href="/easy"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653] hover:bg-white"
                >
                  Start With Easy Mode (12 Guesses)
                </Link>
              </div>
            </div>

            <div className="hidden h-22 w-22 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                Read
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#267653]">
                60s
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                guide
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / CORE RULES + ALPHABETICAL COMPARISON */}
      <section
        aria-labelledby="sec-core-rules"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Core Rules —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-core-rules"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Four simple rules that govern every board.
            </h2>

            <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <li className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <span className="font-mono text-xs font-bold text-[#267653]">RULE 01</span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Stay strictly inside A–Z boundaries
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359] sm:text-[15px]">
                  Your guess must come strictly after the Earlier Boundary and strictly before the
                  Later Boundary in standard English dictionary order. Any word length is allowed.
                </p>
              </li>

              <li className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <span className="font-mono text-xs font-bold text-[#267653]">RULE 02</span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Distance = exact dictionary steps
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359] sm:text-[15px]">
                  Every valid guess reveals the exact count of word entries separating your guess
                  from the target inside our sorted 79,576-word dictionary—not spelling or meaning.
                </p>
              </li>

              <li className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <span className="font-mono text-xs font-bold text-[#267653]">RULE 03</span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Boundaries tighten automatically
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359] sm:text-[15px]">
                  If the answer comes later, your guess moves up to replace the top boundary. If the
                  answer comes earlier, your guess replaces the bottom boundary.
                </p>
              </li>

              <li className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <span className="font-mono text-xs font-bold text-[#267653]">RULE 04</span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Mistakes never cost a turn
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359] sm:text-[15px]">
                  Typos, non-dictionary words, duplicates, and out-of-range guesses are blocked
                  instantly with directional guidance and zero penalty.
                </p>
              </li>
            </ol>

            {/* Valid vs Out-of-Range Alphabetical Rule Illustration */}
            <div className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                Alphabetical Order Check · Valid vs. Out of Range
              </p>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                Example boundaries: <span className="text-[#1D5694]">REVAMPS</span> →{" "}
                <span className="text-[#7A4B08]">REVOKED</span>
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                Compare words letter by letter from left to right. Both boundaries begin with{" "}
                <code>rev-</code>, so any valid guess must also start with <code>rev-</code> and sit
                between <code>reva…</code> and <code>revo…</code>:
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#267653]/30 bg-[#E8F5EE]/60 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#267653]">
                    ✓ Valid Guesses Inside Corridor
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#172D24]">
                    <strong>reveal</strong>, <strong>revenge</strong>, <strong>revenue</strong>,{" "}
                    <strong>review</strong>, <strong>revise</strong> — all come after{" "}
                    <code>revamps</code> and before <code>revoked</code>.
                  </p>
                </div>
                <div className="rounded-xl border border-[#F5C2C0] bg-[#FEF3F2]/70 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#B42318]">
                    ✕ Blocked (0 Guesses Deducted)
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#172D24]">
                    <strong>reach</strong> comes before <code>revamps</code> (<code>a</code> &lt;{" "}
                    <code>v</code>), and <strong>reward</strong> comes after <code>revoked</code> (
                    <code>w</code> &gt; <code>v</code>).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / VISUAL FEEDBACK & EMOJI LEGEND */}
      <section
        aria-labelledby="sec-visual-legend"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Visual Feedback —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-visual-legend"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              How to read direction badges &amp; score card emojis.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Every valid guess in your history—and every square on your spoiler-free share text or
              1080×1080 PNG score card—uses three color-coded signals:
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-3 py-1.5 text-xs font-bold text-[#1D5694]">
                    <IconArrowDown className="h-3.5 w-3.5" />
                    <span>Answer is later</span>
                  </span>
                  <span className="text-lg" aria-hidden="true">
                    🟦
                  </span>
                </div>
                <p className="text-sm text-[#4A6359] sm:text-[15px]">
                  Hidden word appears <strong className="text-[#172D24]">later (toward Z)</strong>{" "}
                  than your guess. Guess moves up as the new Earlier Boundary.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-3 py-1.5 text-xs font-bold text-[#7A4B08]">
                    <IconArrowUp className="h-3.5 w-3.5" />
                    <span>Answer is earlier</span>
                  </span>
                  <span className="text-lg" aria-hidden="true">
                    🟨
                  </span>
                </div>
                <p className="text-sm text-[#4A6359] sm:text-[15px]">
                  Hidden word appears <strong className="text-[#172D24]">earlier (toward A)</strong>{" "}
                  than your guess. Guess moves down as the new Later Boundary.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#267653]/40 bg-[#E8F5EE]/70 p-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#267653] px-3 py-1.5 text-xs font-bold text-white">
                    <IconCheck className="h-3.5 w-3.5" />
                    <span>Exact match</span>
                  </span>
                  <span className="text-lg" aria-hidden="true">
                    🟩
                  </span>
                </div>
                <p className="text-sm text-[#172D24] sm:text-[15px]">
                  You found the hidden middle word! Share your PNG score card or emoji grid without
                  spoiling today&apos;s answer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / WORKED EXAMPLE */}
      <section
        aria-labelledby="sec-worked-example"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Worked Example —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-worked-example"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Watch a 164-word board get solved in 3 guesses.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Suppose today&apos;s starting boundaries are{" "}
              <strong className="text-[#172D24]">BOY</strong> and{" "}
              <strong className="text-[#172D24]">BRAWNY</strong> (164 dictionary candidates
              between them):
            </p>

            <ol className="mt-6 space-y-3.5">
              {WORKED_STEPS.map((item) => (
                <li
                  key={item.step}
                  className={`rounded-2xl border p-5 ${
                    item.direction === "exact"
                      ? "border-[#267653] bg-[#E8F5EE]"
                      : "border-[#D5E1DA] bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#172D24] font-mono text-xs font-bold text-white">
                        {item.step}
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                        {item.guess}
                      </span>
                      <span className="text-xs font-semibold text-[#4A6359]">· {item.distance}</span>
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

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A6359] sm:text-[15px]">
                    {item.note}
                  </p>
                  <p className="mt-2 font-mono text-xs font-semibold text-[#267653]">
                    Window after guess: {item.windowAfter}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 04 / MODES, HINTS & STREAKS */}
      <section
        aria-labelledby="sec-modes-hints"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              04 / Modes &amp; Hints —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-modes-hints"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Rules across every play mode, hint tier, and streak.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              All modes share the same 79,576-word English dictionary, while saving statistics and
              streaks in completely separate buckets so practice never puts your Daily streak at
              risk.
            </p>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Mode</th>
                    <th className="px-4 py-3.5">Window</th>
                    <th className="px-4 py-3.5">Guesses</th>
                    <th className="px-4 py-3.5">Hints</th>
                    <th className="px-4 py-3.5">Clock / Schedule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {MODE_RULES_ROWS.map((row) => (
                    <tr key={row.mode} className="transition hover:bg-[#F3F6F4]/60">
                      <td className="px-4 py-3.5 font-bold">
                        <Link
                          href={row.href}
                          className="text-[#267653] underline-offset-4 hover:underline"
                        >
                          {row.mode}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#172D24]">
                        {row.window}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#4A6359]">{row.guesses}</td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.hints}</td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.timer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Progressive hints
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Hints reveal word length, opening letters, or ending letter without costing a
                  turn. Assisted solves still preserve your streak.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Accurate timer
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Starts on your first valid guess and persists accurately across refreshes on
                  Daily, Unlimited, and Time Attack.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  UTC daily streaks
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Win consecutive UTC Daily Challenges to grow your streak. Archive and Unlimited
                  rounds are tracked separately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 / COMMON MISTAKES */}
      <section
        aria-labelledby="sec-common-mistakes"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              05 / Common Mistakes —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-common-mistakes"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Four beginner habits to avoid from game one.
            </h2>

            <dl className="mt-6 space-y-5">
              <div className="border-l-2 border-[#267653] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Guessing by word meaning instead of alphabetical order
                </dt>
                <dd className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  The hidden word has no thematic connection to the boundaries. Always compare
                  spelling strictly from A to Z.
                </dd>
              </div>

              <div className="border-l-2 border-[#387AC1] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Assuming answers must be 5 letters long
                </dt>
                <dd className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Unlike Wordle, Middle Word Game answers can be 3 letters (<em>tin</em>) or 10+
                  letters (<em>efficiency</em>). Pick whatever everyday word splits the alphabet
                  cleanly.
                </dd>
              </div>

              <div className="border-l-2 border-[#E5A447] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Hugging one boundary instead of halving the range
                </dt>
                <dd className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Guessing a word right next to the top boundary barely shrinks the pool. Aim for
                  the alphabetical midpoint so every guess cuts remaining words roughly in half.
                </dd>
              </div>

              <div className="border-l-2 border-[#172D24] pl-5">
                <dt className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Ignoring the dictionary distance number
                </dt>
                <dd className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  When a guess lands 3 words away, stop jumping far—test close alphabetical
                  neighbors right beside it. Ready to master 5-guess solves? Read our{" "}
                  <Link
                    href="/strategy"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Winning Strategy Guide
                  </Link>{" "}
                  or explore optimal splits in the{" "}
                  <Link
                    href="/solver"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Middle Word Solver
                  </Link>
                  .
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 06 / FAQ */}
      <section
        aria-labelledby="sec-howto-faq"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              06 / FAQ —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-howto-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Rules &amp; gameplay questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={HOW_TO_PLAY_FAQS} />
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
              >
                Play Today&apos;s Daily Puzzle
              </Link>
              <Link
                href="/unlimited"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#172D24] bg-white px-6 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
              >
                Practice in Unlimited Mode
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/how-to-play" tone="surface" />
    </>
  );
}
