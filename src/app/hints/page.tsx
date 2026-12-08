import type { Metadata } from "next";
import Link from "next/link";
import { DailyHintsClient } from "@/components/game/DailyHintsClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Hint Today – Spoiler-Free Daily Middle Word Clues",
  description:
    "Get today's Middle Word Hint without spoiling the answer. Reveal 5 progressive clues for MiddleWordGame.win's Daily Middle Word Game: range, length, vowels, letter pattern, and opening letters.",
  alternates: { canonical: "/hints" },
};

const HINTS_FAQS: FaqItem[] = [
  {
    question: "Which puzzle does Middle Word Hint Today match?",
    answer:
      "Every Middle Word Hint on this page is synced directly with MiddleWordGame.win's original Daily Middle Word Game for the current UTC date. We are an independent site and do not publish clues for PZL or other third-party puzzle websites.",
  },
  {
    question: "Does reading hints here use up my in-game hint counter?",
    answer:
      "No. Viewing progressive clues on this page never alters your in-game hint counter or marks your local board as assisted—though clicking the built-in Hint button on the game board is fastest if you want hints tracked on your score card.",
  },
  {
    question: "When do today's Middle Word Hints refresh?",
    answer:
      "Hints refresh automatically every day at 00:00 UTC the exact moment a new Daily Middle Word Game unlocks worldwide.",
  },
  {
    question: "How many clue levels are available before spoiling the answer?",
    answer:
      "There are 5 progressive spoiler-safe tiers: (1) starting alphabetical boundaries and candidate count, (2) exact word length and vowel count, (3) first letter, (4) outer first-and-last letter pattern, and (5) opening two letters plus ending letter.",
  },
  {
    question: "Can I get hints or answers for past Daily Middle Word puzzles?",
    answer:
      "Yes. You can replay any past date in our Daily Archive (/archive) using its built-in progressive hints, or review recent past solutions on our spoiler-protected Daily Answers page (/answers).",
  },
  {
    question: "Where can I see today's full Middle Word answer if I am still stuck?",
    answer:
      "Open our spoiler-protected Daily Answers page (/answers) to reveal today's complete MiddleWordGame.win solution, or plug your boundaries and clues into our Middle Word Solver (/solver) to narrow down the final few words.",
  },
];

const CLUE_LEVEL_ROWS = [
  {
    tier: "Hint 1",
    strength: "Gentle",
    reveals: "Opening Earlier & Later boundaries + candidate count",
    impact: "Confirms you are on today's exact UTC puzzle without giving away any letters.",
  },
  {
    tier: "Hint 2",
    strength: "Light",
    reveals: "Exact letter count & vowel count",
    impact: "Typically eliminates 75–85% of words inside the alphabetical corridor.",
  },
  {
    tier: "Hint 3",
    strength: "Medium",
    reveals: "First letter of the hidden word",
    impact: "Helpful when opening boundaries span across two different starting letters.",
  },
  {
    tier: "Hint 4",
    strength: "Strong",
    reveals: "Outer frame pattern (first & last letter)",
    impact: "Locks onto plurals (-S), past tense (-D), or common suffixes immediately.",
  },
  {
    tier: "Hint 5",
    strength: "Strongest",
    reveals: "Opening two letters + ending letter",
    impact: "Narrows almost every Classic corridor down to fewer than 3 everyday words.",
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
      name: "Middle Word Hint Today",
      item: "https://middlewordgame.win/hints",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HINTS_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function HintsPage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Full 1040px Progressive Hints Stage */}
      <section className="bg-white pb-8 pt-5 sm:pb-10 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Hint Today<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                5 progressive, spoiler-free clues synced with today&apos;s Daily Middle Word
                Challenge—reveal only what you need.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#E5A447] bg-[#FEF5E7] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#7A4B08]">
                Clues
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#7A4B08]">
                5
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#7A4B08]">
                levels
              </span>
            </div>
          </div>

          <DailyHintsClient />
        </div>
      </section>

      {/* 01 / HOW PROGRESSIVE HINTS WORK */}
      <section
        aria-labelledby="sec-hints-tiers"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Clue Tiers —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-hints-tiers"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Get a gentle nudge without spoiling the solve.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Before jumping straight to{" "}
              <Link
                href="/answers"
                className="font-semibold text-[#267653] underline underline-offset-4"
              >
                Today&apos;s Daily Answer
              </Link>
              , reveal just one clue level above and take two more binary-search guesses on the
              board. Every clue on this page is generated directly from{" "}
              <strong className="text-[#172D24]">MiddleWordGame.win&apos;s</strong> frozen UTC
              daily schedule so the puzzle number, boundaries, and dictionary version always match
              100%.
            </p>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Clue</th>
                    <th className="px-4 py-3.5">Strength</th>
                    <th className="px-4 py-3.5">What It Reveals</th>
                    <th className="px-4 py-3.5">How It Helps</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {CLUE_LEVEL_ROWS.map((row) => (
                    <tr key={row.tier} className="transition hover:bg-[#F3F6F4]/60">
                      <td className="px-4 py-3.5 font-bold text-[#172D24]">{row.tier}</td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#267653]">
                        {row.strength}
                      </td>
                      <td className="px-4 py-3.5 text-[#172D24]">{row.reveals}</td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / COMBINING HINTS WITH BINARY SEARCH */}
      <section
        aria-labelledby="sec-hints-strategy"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Smart Solving —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-hints-strategy"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Turn one clue into an immediate breakthrough.
            </h2>

            <div className="mt-6 space-y-5">
              <div className="border-l-2 border-[#267653] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Pair word length with your tightest corridor
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Once your board narrows below 30 words, knowing the exact letter count (Hint 2)
                  usually leaves only 2 or 3 everyday English words—for instance, between{" "}
                  <code>tide</code> and <code>tired</code>, a 4-letter word ending in{" "}
                  <code>s</code> immediately points to a tiny handful of short plurals.
                </p>
              </div>

              <div className="border-l-2 border-[#387AC1] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Use the Solver when you want to see every remaining match
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Plug your current Earlier &amp; Later boundaries along with the Starting letters,
                  Ending letter, and Word length from this page into our{" "}
                  <Link
                    href="/solver"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Middle Word Solver
                  </Link>{" "}
                  to list every matching word in alphabetical order and highlight the exact median
                  guess.
                </p>
              </div>

              <div className="border-l-2 border-[#E5A447] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Practice solving hint-free over time
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Want to keep your Daily streak spotless without relying on clues? Read our{" "}
                  <Link
                    href="/strategy"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Winning Strategy Guide
                  </Link>{" "}
                  or train midpoint splits in{" "}
                  <Link
                    href="/unlimited"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Unlimited Mode
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / FAQ */}
      <section
        aria-labelledby="sec-hints-faq"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / FAQ —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-hints-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Daily Hints questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={HINTS_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/hints" tone="white" />
    </>
  );
}
