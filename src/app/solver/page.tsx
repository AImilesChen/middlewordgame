import type { Metadata } from "next";
import Link from "next/link";
import { SolverClient } from "@/components/game/SolverClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Solver – Find Alphabetical Words Between Two Words",
  description:
    "Free Middle Word Solver & alphabetical word finder. Enter two boundary words plus optional starting letters, ending letters, word length, and exclusions to get the exact midpoint guess.",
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
      "It searches MiddleWordGame.win's licensed SCOWL v1 dictionary of 79,576 lowercase English words—the exact word list powering our Daily, Unlimited, Archive, and Time Attack boards.",
  },
  {
    question: "How do I use the 'Set as Earlier' and 'Set as Later' buttons?",
    answer:
      "Copy the green Recommended Midpoint Guess into your game. If the game says 'Answer is later', click Set as Earlier (A →) to move the lower boundary up. If it says 'Answer is earlier', click Set as Later (→ Z) to pull the upper boundary down—instantly computing your next optimal split.",
  },
  {
    question: "Can I filter by both starting letters and ending letters from in-game hints?",
    answer:
      "Yes. Enter any unlocked clue from your board into Starts with, Ends with, and Word length, and list already-tried words in Exclude words to shrink hundreds of candidates down to just a few possibilities.",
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

const WEB_APP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Middle Word Solver",
  url: "https://middlewordgame.win/solver",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free client-side alphabetical word finder and binary-search midpoint calculator for Middle Word Game.",
};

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEB_APP_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Full 1040px Solver Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Solver<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Find every English word between two alphabetical boundaries and compute the exact
                binary-search midpoint.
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
              Our <strong className="text-[#172D24]">Middle Word Solver</strong> runs binary search
              across our sorted 79,576-word English dictionary right inside your browser and
              highlights the exact median candidate in green. Guessing near that midpoint ensures
              every turn eliminates roughly half of all remaining words—the mathematical core of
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
                  Filters 79,576 sorted words client-side in milliseconds with zero server lag or
                  login.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Full hint matching
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Filter by starting letters, ending letters, exact word length, and excluded
                  guesses simultaneously.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  One-click tightening
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Click <em>Set as Earlier</em> or <em>Set as Later</em> after each guess to narrow
                  the corridor without retyping.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / 3-STEP SOLVING WORKFLOW */}
      <section
        aria-labelledby="sec-solver-workflow"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Step-by-Step —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-solver-workflow"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              How to narrow 250 words down to 1 in three clicks.
            </h2>

            <ol className="mt-6 space-y-5">
              <li className="border-l-2 border-[#267653] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  1. Enter your current Earlier &amp; Later boundaries
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Type the top and bottom words from your active puzzle (for example,{" "}
                  <code>tide</code> and <code>tired</code>). The solver immediately calculates how
                  many English entries sit between them and highlights the exact midpoint.
                </p>
              </li>

              <li className="border-l-2 border-[#387AC1] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  2. Copy the midpoint and tighten one boundary
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Play the recommended midpoint word in your board. Depending on the arrow feedback,
                  click <strong>Set as Earlier (A →)</strong> or <strong>Set as Later (→ Z)</strong>{" "}
                  inside the green banner—cutting the remaining list by 50% instantly.
                </p>
              </li>

              <li className="border-l-2 border-[#E5A447] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  3. Layer unlocked hints to pinpoint the answer
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Have a clue like <em>4 letters</em> and <em>Ends with &ldquo;S&rdquo;</em>? Fill
                  those fields in and the candidate grid collapses from hundreds of words down to a
                  handful of everyday matches. Want to train without a solver? Read our{" "}
                  <Link
                    href="/strategy"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Winning Strategy Guide
                  </Link>{" "}
                  or practice in{" "}
                  <Link
                    href="/unlimited"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Unlimited Mode
                  </Link>
                  .
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* 03 / FAQ */}
      <section
        aria-labelledby="sec-solver-faq"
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

      <ExploreMoreSection currentPath="/solver" tone="white" />
    </>
  );
}
