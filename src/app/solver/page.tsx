import type { Metadata } from "next";
import Link from "next/link";
import { SolverClient } from "@/components/game/SolverClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Solver – Find Alphabetical Words Between Two Boundaries",
  description:
    "Free Middle Word Solver for the Middle Word Game. Enter two boundary words plus optional length, starting letters, and exclusions to list sorted English candidates and the best midpoint guess.",
  alternates: { canonical: "/solver" },
};

const SOLVER_FAQS: FaqItem[] = [
  {
    question: "How does the Middle Word Solver pick the recommended midpoint guess?",
    answer:
      "After filtering all English words alphabetically between your earlier and later boundaries, the Middle Word Solver selects the exact median entry of the remaining list so your next guess cuts the search space in half.",
  },
  {
    question: "Which dictionary does the Middle Word Solver search?",
    answer:
      "It searches MiddleWordGame.win's licensed SCOWL v1 dictionary of 79,576 lowercase English words—the exact word list powering our Daily and Unlimited Middle Word Game boards.",
  },
  {
    question: "Will this Middle Word Solver work for third-party alphabetical word games?",
    answer:
      "It helps narrow alphabetical candidates for any English word-between-words puzzle, though third-party websites may use different dictionaries, so exact answers on external sites cannot be guaranteed.",
  },
  {
    question: "What if one of my boundary words is not in the dictionary?",
    answer:
      "The Middle Word Solver still works by locating where that word falls in strict A–Z order and returning every valid dictionary word strictly between the two boundaries.",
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
      name: "Middle Word Solver",
      item: "https://middlewordgame.win/solver",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SOLVER_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function SolverPage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Solver Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Solver<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Enter two boundary words to list every valid English candidate and highlight the
                optimal midpoint guess.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#4A6359]">
                Dict
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#267653]">
                79k
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                words
              </span>
            </div>
          </div>

          <SolverClient />
        </div>
      </section>

      {/* 01 / BINARY SEARCH ASSISTANT */}
      <section
        aria-labelledby="sec-solver-how"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Midpoint Tool —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-solver-how"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Find the exact alphabetical median in milliseconds.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Our <strong className="text-[#172D24]">Middle Word Solver</strong> highlights the
              exact median candidate in green. Guessing near that midpoint ensures every turn
              eliminates roughly half of all remaining dictionary entries—the mathematical core of
              solving any{" "}
              <Link href="/" className="font-semibold text-[#267653] underline underline-offset-4">
                Middle Word Game
              </Link>{" "}
              board in 5–6 turns.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Instant local search
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Filters 79,576 sorted words client-side in milliseconds with zero server wait.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Hint-aware filters
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Combine starting prefix, exact word length, and excluded guesses cleanly.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  One-click copy
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Copy filtered candidate words or reset inputs immediately for your next round.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / FAQ */}
      <section
        aria-labelledby="sec-solver-faq"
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
              id="sec-solver-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Solver questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={SOLVER_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/solver" tone="surface" />
    </>
  );
}
