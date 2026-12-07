import type { Metadata } from "next";
import Link from "next/link";
import { MiddleWordBoard } from "@/components/game/MiddleWordBoard";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";
import { DailyCommentsSection } from "@/components/sections/DailyCommentsSection";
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
    question: "What does dictionary distance mean in Middle Word Game?",
    answer:
      "Dictionary distance is the exact number of word entries separating your guess from the hidden answer inside our sorted 79,576-word English dictionary (version v1). It measures strict A–Z alphabetical distance, not spelling similarity or meaning.",
  },
  {
    question: "How is Middle Word Game different from Wordle or Contexto?",
    answer:
      "Wordle tests letter placement inside fixed 5-letter words, and Contexto ranks guesses by AI semantic similarity. Middle Word Game is a pure alphabetical binary-search game: any valid English word length is allowed, and every guess gives deterministic alphabetical direction and exact dictionary distance.",
  },
  {
    question: "Do invalid, duplicate, or out-of-range guesses cost a turn?",
    answer:
      "No. Empty inputs, misspelled words outside the dictionary, repeated guesses, and words outside your current earlier/later boundaries are blocked automatically without deducting a guess.",
  },
  {
    question: "When does the Daily Middle Word Game reset?",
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
    note: "Splits the opening range cleanly. Because the hidden word comes later in the alphabet, apricot moves up to become your new Earlier Boundary.",
  },
  {
    step: 2,
    guess: "atlas",
    distance: "4 words away",
    direction: "earlier" as const,
    windowAfter: "apricot → atlas",
    note: "A huge jump—only 4 dictionary entries away! That tells you the target sits immediately before atlas in alphabetical order.",
  },
  {
    step: 3,
    guess: "asleep",
    distance: "1 word away",
    direction: "later" as const,
    windowAfter: "asleep → atlas",
    note: "Now locked onto the 'as-' prefix with a distance of just 1 dictionary entry between asleep and atlas.",
  },
  {
    step: 4,
    guess: "aspect",
    distance: "Exact match",
    direction: "exact" as const,
    windowAfter: "Solved in 4/10 guesses",
    note: "Hidden word solved through pure alphabetical deduction—zero hints used.",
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
  },
  {
    mode: "Daily Challenge",
    href: "/",
    range: "100–300 words",
    guesses: "10 guesses",
    hints: "2 hints",
    timer: "00:00 UTC reset",
  },
  {
    mode: "Unlimited Classic",
    href: "/unlimited",
    range: "100–300 words",
    guesses: "10 guesses",
    hints: "2 hints",
    timer: "Untimed",
  },
  {
    mode: "Hard Mode",
    href: "/hard",
    range: "500–1,500 words",
    guesses: "10 guesses",
    hints: "0 hints",
    timer: "Untimed",
  },
  {
    mode: "Time Attack",
    href: "/timed",
    range: "100–300 words",
    guesses: "10 guesses",
    hints: "2 hints",
    timer: "60s / 120s / 180s",
  },
];

const EXPLORE_MODES = [
  {
    href: "/unlimited",
    tag: "Endless Play",
    title: "Middle Word Unlimited",
    description:
      "Play back-to-back puzzles on Easy, Classic, or Hard with automatic 50-word repeat avoidance.",
  },
  {
    href: "/archive",
    tag: "Past Dates",
    title: "Daily Archive",
    description:
      "Replay any published MiddleWordGame.win daily board by UTC date without altering your live streak.",
  },
  {
    href: "/timed",
    tag: "60s · 120s · 180s",
    title: "Time Attack",
    description:
      "Race an absolute countdown clock on Classic ranges and record your fastest solve time per tier.",
  },
  {
    href: "/challenge",
    tag: "Head-to-Head",
    title: "Friend Challenge",
    description:
      "Share a spoiler-free seeded URL so friends play the exact same word and compare guesses and time.",
  },
  {
    href: "/solver",
    tag: "Filter Tool",
    title: "Middle Word Solver",
    description:
      "List every dictionary word between two boundaries and highlight the optimal median midpoint guess.",
  },
  {
    href: "/hints",
    tag: "Spoiler-Safe",
    title: "Today's Daily Hints",
    description:
      "Reveal progressive clues for today's MiddleWordGame.win board one step at a time.",
  },
  {
    href: "/answers",
    tag: "Solutions",
    title: "Today's Daily Answer",
    description:
      "Check today's spoiler-protected solution and recent past daily answers for MiddleWordGame.win.",
  },
  {
    href: "/creator",
    tag: "9:16 Vertical",
    title: "Creator Mode Studio",
    description:
      "Distraction-free vertical recording layout with oversized typography for TikTok and YouTube Shorts.",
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
          ABOVE-THE-FOLD: EDITORIAL HEADER + SPACIOUS GAME STAGE
         ========================================================= */}
      <section className="bg-white pb-16 pt-6 sm:pb-20 sm:pt-10">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6">
          {/* Editorial Masthead aligned with Stage */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#267653]">
                — Daily Word Puzzle —
              </p>
              <h1 className="mt-1.5 font-[family-name:var(--font-display)] text-[38px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[52px]">
                Middle Word Game<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-2.5 max-w-xl text-base leading-relaxed text-[#4A6359] sm:text-lg">
                Somewhere between two alphabetical words is the hidden answer you&apos;re looking
                for. Free to play daily or unlimited—no sign-up.
              </p>
            </div>

            {/* Clean Editorial Challenge Stamp (Desktop/Tablet) */}
            <div className="hidden h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                The Goal
              </span>
              <span className="font-[family-name:var(--font-display)] text-2xl font-bold leading-none text-[#267653]">
                10
              </span>
              <span className="mt-0.5 text-[10px] font-semibold leading-tight text-[#4A6359]">
                guesses to
                <br />
                find it
              </span>
            </div>
          </div>

          {/* Interactive Game Stage (Input embedded right between Earlier & Later boundaries!) */}
          <MiddleWordBoard mode="daily" />
        </div>
      </section>

      {/* =========================================================
          01 / OVERVIEW — Large-Type Editorial Rail
         ========================================================= */}
      <section
        aria-labelledby="sec-overview"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Overview —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-overview"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Find a word hiding in plain alphabetical order.
            </h2>

            <p className="mt-5 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
              <strong className="text-[#172D24]">Middle Word Game</strong> is a clean, deterministic
              English word-guessing puzzle built around strict A–Z dictionary order. Every round
              gives you two visible anchor words—an earlier boundary and a later boundary—with one
              hidden target word sitting somewhere between them.
            </p>

            <p className="mt-4 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
              Unlike 5-letter grid puzzles or semantic AI word games, Middle Word Game rewards pure
              alphabetical reasoning and everyday English vocabulary. Each valid guess narrows the
              corridor and reveals the exact number of dictionary entries separating your word from
              the hidden answer.
            </p>

            {/* Clean Mode & Difficulty Table inside Overview */}
            <div className="mt-8 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#E9F0EC] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Mode (Click to Play)</th>
                    <th className="px-4 py-3.5">Word Window</th>
                    <th className="px-4 py-3.5">Guesses</th>
                    <th className="px-4 py-3.5">Hints</th>
                    <th className="px-4 py-3.5">Clock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {MODE_COMPARISON_ROWS.map((row) => (
                    <tr key={row.mode} className="transition hover:bg-[#F3F6F4]/70">
                      <td className="px-4 py-3.5">
                        <Link
                          href={row.href}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E8F5EE] px-3 py-1 text-xs font-bold text-[#267653] transition hover:bg-[#267653] hover:text-white sm:text-sm"
                        >
                          <span>{row.mode}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#172D24] sm:text-sm">
                        {row.range}
                      </td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.guesses}</td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.hints}</td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.timer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          02 / HOW TO PLAY — Single-Column Spacious Steps + Worked Example
         ========================================================= */}
      <section
        aria-labelledby="sec-how-to-play"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / How to Play —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-how-to-play"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              How to play Middle Word Game
            </h2>

            <p className="mt-4 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
              You don&apos;t need to memorize complex rules. Every Daily and Unlimited board follows
              the exact same four-step loop:
            </p>

            <ol className="mt-8 space-y-6">
              <li className="border-b border-[#E5EDE8] pb-6">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  1. Read the two starting boundaries
                </h3>
                <p className="mt-2 text-base leading-[1.75] text-[#4A6359] sm:text-[17px]">
                  The top card shows the <strong className="text-[#172D24]">alphabetically earlier</strong>{" "}
                  word, and the bottom card shows the{" "}
                  <strong className="text-[#172D24]">alphabetically later</strong> word. Your hidden
                  target sits strictly between those two entries in our sorted English dictionary.
                </p>
              </li>

              <li className="border-b border-[#E5EDE8] pb-6">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  2. Type any valid English word in the middle box
                </h3>
                <p className="mt-2 text-base leading-[1.75] text-[#4A6359] sm:text-[17px]">
                  Any word length is allowed as long as it appears in our 79,576-word dictionary and
                  falls between the active boundaries. Misspellings, duplicates, and out-of-range
                  guesses are blocked safely and never cost you a turn.
                </p>
              </li>

              <li className="border-b border-[#E5EDE8] pb-6">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  3. Read the direction and exact dictionary distance
                </h3>
                <p className="mt-2 text-base leading-[1.75] text-[#4A6359] sm:text-[17px]">
                  Immediately after submitting, you learn whether the hidden word comes{" "}
                  <strong className="text-[#1D5694]">later</strong> or{" "}
                  <strong className="text-[#7A4B08]">earlier</strong> than your guess, plus how many
                  dictionary entries separate you from the answer. Your guess automatically replaces
                  one boundary to shrink the window.
                </p>
              </li>

              <li>
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  4. Narrow the bracket, solve, and share spoiler-free
                </h3>
                <p className="mt-2 text-base leading-[1.75] text-[#4A6359] sm:text-[17px]">
                  Keep bisecting the corridor until you land on the exact hidden word before your
                  guesses run out. Copy your spoiler-free emoji trail (🟦 later · 🟨 earlier · 🟩
                  exact) or download a 1080×1080 PNG score card.
                </p>
              </li>
            </ol>

            {/* Clean Vertical Timeline Worked Example (Full Width inside Single Column!) */}
            <div className="mt-10 rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E1DA] pb-4">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                  Worked Example: Solving a Board in 4 Guesses
                </h3>
                <span className="rounded-lg bg-white px-3 py-1 font-mono text-xs font-bold text-[#172D24]">
                  Start: apple → banana
                </span>
              </div>

              <ol className="relative mt-6 space-y-6 border-l-2 border-[#C2D4CA] pl-6">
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
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                          {item.guess}
                        </span>
                        <span className="text-sm font-semibold text-[#4A6359]">
                          · {item.distance}
                        </span>
                      </div>

                      {item.direction === "exact" ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#267653] px-3 py-1 text-xs font-bold text-white">
                          <IconCheck className="h-3.5 w-3.5" />
                          <span>Exact match</span>
                        </span>
                      ) : item.direction === "later" ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-3 py-1 text-xs font-bold text-[#1D5694]">
                          <IconArrowDown className="h-3.5 w-3.5" />
                          <span>Answer is later</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-3 py-1 text-xs font-bold text-[#7A4B08]">
                          <IconArrowUp className="h-3.5 w-3.5" />
                          <span>Answer is earlier</span>
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-base leading-relaxed text-[#4A6359]">{item.note}</p>
                    <p className="mt-1.5 font-mono text-xs font-bold text-[#267653]">
                      New window: {item.windowAfter}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/how-to-play"
                className="inline-flex min-h-12 items-center rounded-xl border border-[#267653] bg-white px-5 text-sm font-bold text-[#267653] transition hover:bg-[#267653] hover:text-white"
              >
                Read Complete Rules Guide →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          03 / THE MECHANICS — Deep Original SEO Content
         ========================================================= */}
      <section
        aria-labelledby="sec-mechanics"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Deep Dive —
            </p>
          </div>

          <div className="max-w-[740px] space-y-10">
            <div>
              <h2
                id="sec-mechanics"
                className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
              >
                How alphabetical distance is calculated
              </h2>
              <p className="mt-4 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
                MiddleWordGame.win sorts its licensed <strong className="text-[#172D24]">SCOWL v1 dictionary</strong>{" "}
                of <strong className="text-[#172D24]">79,576 lowercase English words</strong> in
                strict ASCII alphabetical order—the same ordering used in print dictionaries. Every
                word receives a fixed integer position from 0 to 79,575.
              </p>
              <p className="mt-4 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
                When you enter a guess, the engine compares your word&apos;s index against the
                hidden word&apos;s index. The distance number is simply the exact difference between
                those two positions. Because every word in the dictionary is fixed for version{" "}
                <code>v1</code>, feedback is 100% objective—never randomized or influenced by fuzzy
                word-embedding models.
              </p>
            </div>

            <div className="border-t border-[#D5E1DA] pt-8">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                Why the first differing letter narrows the search fastest
              </h3>
              <p className="mt-3 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
                When two boundaries share an opening prefix—for example, <code>compact</code> and{" "}
                <code>condition</code> both start with <code>co</code>—every valid candidate inside
                that window begins with <code>co</code>. The real alphabetical space lives at the{" "}
                <strong className="text-[#172D24]">third letter</strong> (between <code>m</code> and{" "}
                <code>n</code>). Focusing immediately on the first letter where the two boundaries
                diverge lets you visualize the true midpoint in seconds.
              </p>
            </div>

            <div className="border-t border-[#D5E1DA] pt-8">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                Three common mistakes beginners make
              </h3>
              <ul className="mt-4 space-y-4 text-base leading-[1.75] text-[#4A6359] sm:text-[17px]">
                <li>
                  <strong className="text-[#172D24]">1. Guessing too close to one edge:</strong>{" "}
                  Entering a word right next to the top or bottom boundary only eliminates a tiny
                  sliver of candidates if you guess on the wrong side. Aiming near the middle cuts
                  the board cleanly in half every single time.
                </li>
                <li>
                  <strong className="text-[#172D24]">2. Ignoring short everyday words:</strong>{" "}
                  Players often search for long, clever vocabulary while overlooking common
                  4–6 letter words sitting right in the center of the prefix range. Our Daily and
                  Classic answer pools deliberately prioritize familiar English words.
                </li>
                <li>
                  <strong className="text-[#172D24]">3. Burning hints on turn 1 or 2:</strong>{" "}
                  Revealing word length when 200 words remain still leaves dozens of possibilities.
                  Save your hints until fewer than 35 candidates remain, where knowing the exact
                  length or opening letters practically hands you the answer.
                </li>
              </ul>
            </div>

            <div className="border-t border-[#D5E1DA] pt-8">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
                Middle Word Game vs. Wordle &amp; Contexto
              </h3>
              <p className="mt-3 text-base leading-[1.8] text-[#4A6359] sm:text-[17px]">
                Fans of daily browser word games often pair Middle Word Game with Wordle or
                Contexto because each exercises a completely different brain muscle. Wordle focuses
                on fixed 5-letter spelling patterns, Contexto tests semantic topic associations, and{" "}
                <strong className="text-[#172D24]">Middle Word Game</strong> turns the entire
                English dictionary into a crisp binary-search deduction puzzle with zero guesswork
                about how clues are scored.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          04 / STRATEGY — 4 Large-Type Practical Tips
         ========================================================= */}
      <section
        aria-labelledby="sec-strategy"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              04 / Strategy —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-strategy"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Tips for solving Middle Word Game faster
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Compare the first differing letter
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                  Ignore shared starting letters and split the alphabet strictly at the first
                  position where the earlier and later boundaries differ.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Make wide midpoint guesses early
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                  On turns 1–3, your goal is eliminating half the dictionary—not getting lucky. A
                  250-word range collapses to ~15 words in just four clean splits.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Think common roots, not rare jargon
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                  Once distance drops under 15 words, scan familiar everyday nouns, verbs, and
                  adjectives on that prefix—not obscure dictionary trivia.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Watch dictionary cluster density
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                  A single root word often brings plurals and verb forms (`-s`, `-ed`, `-ing`). If
                  distance is 3 words away, check sibling forms of nearby root words first.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/strategy"
                className="inline-flex min-h-12 items-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
              >
                Read Full Strategy Guide →
              </Link>
              <Link
                href="/solver"
                className="inline-flex min-h-12 items-center rounded-xl border border-[#D5E1DA] bg-white px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                Practice Midpoints in Solver →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          05 / MODES & TOOLS — Clean Scannable Directory
         ========================================================= */}
      <section
        aria-labelledby="sec-explore"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              05 / Explore —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-explore"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Keep exploring Middle Word Game
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Every mode and helper runs free in your browser with local progress saving and zero
              downloads.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {EXPLORE_MODES.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-2xl border border-[#D5E1DA] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#267653] hover:shadow-xs"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                      {item.tag}
                    </span>
                    <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24] group-hover:text-[#267653]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                      {item.description}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-bold text-[#267653]">Open →</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          06 / FAQ — Spacious Single-Column Accordion
         ========================================================= */}
      <section
        aria-labelledby="sec-faq"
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
              id="sec-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Middle Word Game FAQ
            </h2>
            <p className="mt-3 text-base text-[#4A6359] sm:text-[17px]">
              Answers to common questions about rules, dictionary distance, UTC daily resets,
              archives, and friend challenges.
            </p>

            <div className="mt-6">
              <FaqAccordion items={HOME_FAQS} />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          07 / THE CONVERSATION — Real KV Spoiler-Free Comments
         ========================================================= */}
      <section
        aria-label="Player comments"
        className="-mb-16 border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              07 / The Conversation —
            </p>
          </div>

          <div className="max-w-[740px]">
            <DailyCommentsSection />
          </div>
        </div>
      </section>
    </>
  );
}
