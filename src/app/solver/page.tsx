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
        <div className="mx-auto max-w-[780px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Solver
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Enter any two alphabetical boundary words from a Middle Word Game to view every
            matching English word, filter by length or prefix, and spot the optimal binary-search
            midpoint.
          </p>
        </div>

        <div className="mt-6">
          <SolverClient />
        </div>
      </section>

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Binary Search Assistant
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              How to Use the Middle Word Solver to Learn Optimal Guesses
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Our <strong className="text-[#172D24]">Middle Word Solver</strong> highlights the exact
              median candidate in green. Guessing near that midpoint ensures every turn eliminates
              roughly half of all remaining dictionary entries—the mathematical core of solving any{" "}
              <Link href="/" className="font-semibold text-[#267653] underline">
                Middle Word Game
              </Link>{" "}
              board in 5–6 turns.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Once you unlock a first-letter or word-length hint during a round, add those optional
              filters and exclude already-guessed words to collapse a wide corridor down to just a
              few realistic everyday English answers.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Solver Features
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Fast, Local &amp; Exact
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#4A6359]">
              <li>
                <strong className="text-[#172D24]">Instant client-side binary search:</strong>{" "}
                Filters 79,576 sorted words in milliseconds right inside your browser.
              </li>
              <li>
                <strong className="text-[#172D24]">Prefix &amp; length filtering:</strong> Combine
                starting letters, word length, and excluded guesses cleanly.
              </li>
              <li>
                <strong className="text-[#172D24]">One-click copy &amp; reset:</strong> Copy the
                filtered candidate list or clear inputs immediately for the next round.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Middle Word Solver FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={SOLVER_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/solver" />
    </div>
  );
}
