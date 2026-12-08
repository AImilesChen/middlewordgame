import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowDown, IconArrowUp, IconCheck } from "@/components/game/Icons";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Game Strategy – Solve Puzzles in Fewer Guesses",
  description:
    "Master Middle Word Game with practical binary search tactics, prefix density tips, distance-radar endgame habits, and Hard Mode strategies to win in 5–6 guesses.",
  alternates: {
    canonical: "/strategy",
  },
};

const BINARY_SEARCH_ROWS = [
  {
    tier: "Easy Mode",
    window: "30–80 words",
    afterOne: "~25 words",
    afterTwo: "~12 words",
    afterThree: "~6 words",
    targetTurns: "3–5 guesses",
  },
  {
    tier: "Daily & Classic",
    window: "100–300 words",
    afterOne: "~100 words",
    afterTwo: "~50 words",
    afterThree: "~25 words",
    targetTurns: "5–6 guesses",
  },
  {
    tier: "Hard Mode",
    window: "500–1,500 words",
    afterOne: "~500 words",
    afterTwo: "~250 words",
    afterThree: "~125 words",
    targetTurns: "7–9 guesses",
  },
];

const CORE_TACTICS = [
  {
    num: "01",
    title: "Cut the range in half on guesses 1–3",
    body: "In Classic mode you start with 100 to 300 candidate words. Aim near the alphabetical midpoint on your opening two or three guesses. Even if every probe misses, halving a 250-word window three times shrinks it to roughly 30 candidates—leaving 7 turns to pinpoint the exact target.",
  },
  {
    num: "02",
    title: "Account for dense English prefixes",
    body: "The English dictionary is not evenly spaced. Prefixes like con-, pre-, re-, st-, and un- pack hundreds of entries into a tiny alphabetical slice, while letters after k, q, or v are sparse. Watch the remaining-words counter after each guess to calibrate how dense your current prefix is.",
  },
  {
    num: "03",
    title: "Read dictionary distance like a radar",
    body: "When your guess lands within 10–15 words of the answer, remember that valid guesses include plurals and verb forms (play, played, player, playing, plays). One root family easily spans 5–8 dictionary indexes, so a distance of 10 often means you are just one or two root words away.",
  },
  {
    num: "04",
    title: "Favor everyday English in the endgame",
    body: "While our valid guess dictionary accepts 79,576 words so your probes almost never get rejected, Daily and Classic answers are drawn strictly from common everyday English vocabulary. Once you narrow below 20 words, prioritize familiar words over archaic or hyper-technical terms.",
  },
  {
    num: "05",
    title: "Save hints for the final 35-word stretch",
    body: "Avoid spending hints on turn 1 when boundaries are still wide. Wait until fewer than 35 words remain: revealing exact word length or outer letters at that point routinely collapses the entire corridor to two or three realistic answers.",
  },
];

const PREFIX_DENSITY_ROWS = [
  {
    prefix: "con- / com- / pro- / pre-",
    density: "Very Dense",
    tone: "dense" as const,
    note: "Latin prefixes stack hundreds of nouns, verbs, and -tion forms back-to-back. Bias your midpoint probe slightly closer to the dense cluster.",
  },
  {
    prefix: "re- / st- / tr- / un-",
    density: "Dense",
    tone: "dense" as const,
    note: "Un- and re- mirror huge swathes of common verbs and adjectives. Check the remaining count after guess 1 before jumping too far.",
  },
  {
    prefix: "ch- / sh- / th- / wh-",
    density: "Moderate",
    tone: "moderate" as const,
    note: "Balanced mix of short everyday roots and compound words. Standard alphabetical midpoint guesses work cleanly here.",
  },
  {
    prefix: "kn- / qu- / tw- / v- / z-",
    density: "Sparse",
    tone: "sparse" as const,
    note: "Wide spelling gaps may hold only a few dozen entries. A seemingly big alphabetical jump might only move 10–15 dictionary indexes.",
  },
];

const RADAR_RANGES = [
  {
    distance: "1–5 words away",
    label: "Same root family or immediate neighbor",
    direction: "exact" as const,
    action:
      "Stop jumping! Test direct inflections (plural -s, past -ed, -er, -ing) or the very next alphabetical root beside your guess.",
  },
  {
    distance: "6–15 words away",
    label: "1–3 root words away",
    direction: "later" as const,
    action:
      "Shift the 3rd or 4th letter by one step in the arrow direction (for example, from plaid toward plain or plank).",
  },
  {
    distance: "16–45 words away",
    label: "Mid-corridor approach",
    direction: "earlier" as const,
    action:
      "Treat this as one more clean binary split: pick a common everyday word midway between your guess and the opposite boundary.",
  },
];

const STRATEGY_FAQS: FaqItem[] = [
  {
    question: "What is the theoretical minimum number of guesses to guarantee a Classic win?",
    answer:
      "Classic corridors hold 100 to 300 dictionary words. Because log2(300) is about 8.2, pure binary search mathematically guarantees finding any word in 9 guesses or fewer—leaving you a full turn of safety inside the 10-guess limit.",
  },
  {
    question: "Should my opening guess be a common word or any valid dictionary word?",
    answer:
      "Any valid English word works for your opening 2–3 probes! In fact, picking an uncommon or inflected word that sits dead-center alphabetically is often better than guessing a popular word near one edge of the corridor.",
  },
  {
    question: "Why did a 1-letter spelling change jump 40 words in the dictionary?",
    answer:
      "When two words share a dense prefix like con- or str-, changing a single letter (such as strain to strap) skips over dozens of intervening words, plurals, and compound forms. Always pair spelling intuition with the remaining-words counter.",
  },
  {
    question: "How do I beat Hard Mode (500–1,500 words) with zero hints?",
    answer:
      "Disciplined halving is everything in Hard Mode. Spend guesses 1 through 5 strictly bisecting the remaining pool—never gambling on a hunch early. Five clean splits reduce 1,500 words to roughly 45, leaving 5 full turns to finish.",
  },
  {
    question: "Can I use the Middle Word Solver to train my strategy?",
    answer:
      "Yes! After finishing a Daily or Unlimited board, enter the starting boundaries into our Middle Word Solver (/solver) to compare your actual probes against the exact dictionary median at each turn.",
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
      name: "Winning Strategy",
      item: "https://middlewordgame.win/strategy",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: STRATEGY_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function StrategyPage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead aligned to 1040px */}
      <section className="bg-white pb-12 pt-6 sm:pb-16 sm:pt-10">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-[740px]">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
                Tips &amp; Tactics —
              </p>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[50px]">
                Middle Word Game Strategy Guide<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[18px]">
                Because every guess returns an exact dictionary distance and direction, Middle Word
                Game rewards calm binary search over random guessing. Use these five tactics,
                prefix-density habits, and endgame distance cues to cut your average score down to
                5 or 6 guesses.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/unlimited"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#1D5D41]"
                >
                  Test Strategy in Unlimited Mode →
                </Link>
                <Link
                  href="/solver"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653] hover:bg-white"
                >
                  Inspect Midpoints in Solver
                </Link>
              </div>
            </div>

            <div className="hidden h-22 w-22 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                Target
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#267653]">
                5–6
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                guesses
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / BINARY SEARCH MATH */}
      <section
        aria-labelledby="sec-strategy-math"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Binary Search —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-strategy-math"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Why halving the corridor beats nibbling every time.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Guessing a word right beside the top boundary eliminates only a handful of entries.
              Guessing near the alphabetical center eliminates <strong className="text-[#172D24]">half the board in one turn</strong>—no
              matter which arrow comes back. Here is how fast three disciplined midpoint probes
              collapse every difficulty tier:
            </p>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Mode</th>
                    <th className="px-4 py-3.5">Start Pool</th>
                    <th className="px-4 py-3.5">After #1</th>
                    <th className="px-4 py-3.5">After #2</th>
                    <th className="px-4 py-3.5">After #3</th>
                    <th className="px-4 py-3.5">Typical Win</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {BINARY_SEARCH_ROWS.map((row) => (
                    <tr key={row.tier} className="transition hover:bg-[#F3F6F4]/60">
                      <td className="px-4 py-3.5 font-bold text-[#172D24]">{row.tier}</td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#4A6359]">
                        {row.window}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#4A6359]">{row.afterOne}</td>
                      <td className="px-4 py-3.5 tabular-nums text-[#4A6359]">{row.afterTwo}</td>
                      <td className="px-4 py-3.5 tabular-nums font-semibold text-[#172D24]">
                        {row.afterThree}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#267653]">
                        {row.targetTurns}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / FIVE CORE TACTICS */}
      <section
        aria-labelledby="sec-core-tactics"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Core Tactics —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-core-tactics"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Five habits that turn 10-guess scrambles into 5-guess solves.
            </h2>

            <ol className="mt-7 space-y-4">
              {CORE_TACTICS.map((tactic) => (
                <li
                  key={tactic.num}
                  className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5 sm:p-6"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                      TACTIC {tactic.num}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
                    {tactic.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
                    {tactic.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 03 / PREFIX DENSITY MAP */}
      <section
        aria-labelledby="sec-prefix-density"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Prefix Density —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-prefix-density"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Where the English dictionary clusters—and where it thins out.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Alphabetical midpoint does not always equal dictionary midpoint. Knowing which
              letter clusters are packed versus sparse keeps you from accidentally wasting turns on
              lopsided splits:
            </p>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Prefix Group</th>
                    <th className="px-4 py-3.5">Density</th>
                    <th className="px-4 py-3.5">Midpoint Adjustment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {PREFIX_DENSITY_ROWS.map((row) => (
                    <tr key={row.prefix} className="transition hover:bg-[#F3F6F4]/60">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#172D24]">
                        {row.prefix}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            row.tone === "dense"
                              ? "bg-[#FEF5E7] text-[#7A4B08]"
                              : row.tone === "moderate"
                                ? "bg-[#EDF5FC] text-[#1D5694]"
                                : "bg-[#E8F5EE] text-[#267653]"
                          }`}
                        >
                          {row.density}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / ENDGAME DISTANCE RADAR */}
      <section
        aria-labelledby="sec-endgame-radar"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              04 / Endgame Radar —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-endgame-radar"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Translate small distance numbers into exact root-word steps.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Because our 79,576-word dictionary includes plurals and verb forms, a single root
              family like <code>play</code> → <code>played</code> → <code>player</code> →{" "}
              <code>players</code> → <code>playing</code> → <code>plays</code> occupies 6
              consecutive slots. Use this quick radar once you get under 45 words away:
            </p>

            <div className="mt-6 space-y-3.5">
              {RADAR_RANGES.map((item) => (
                <div
                  key={item.distance}
                  className={`rounded-2xl border p-5 ${
                    item.direction === "exact"
                      ? "border-[#267653]/40 bg-[#E8F5EE]/70"
                      : "border-[#D5E1DA] bg-[#F3F6F4]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[#172D24]">
                        {item.distance}
                      </span>
                      <span className="text-xs font-semibold text-[#4A6359]">· {item.label}</span>
                    </div>

                    {item.direction === "exact" ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#267653] px-2.5 py-1 text-xs font-bold text-white">
                        <IconCheck className="h-3.5 w-3.5" />
                        <span>Pinpoint zone</span>
                      </span>
                    ) : item.direction === "later" ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#EDF5FC] px-2.5 py-1 text-xs font-bold text-[#1D5694]">
                        <IconArrowDown className="h-3.5 w-3.5" />
                        <span>Step 1–3 roots</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF5E7] px-2.5 py-1 text-xs font-bold text-[#7A4B08]">
                        <IconArrowUp className="h-3.5 w-3.5" />
                        <span>One more split</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-[15px]">
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 / MODE-SPECIFIC TACTICS */}
      <section
        aria-labelledby="sec-mode-tactics"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              05 / Mode Playbooks —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-mode-tactics"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Adjust your pace for Daily, Hard Mode, and Time Attack.
            </h2>

            <div className="mt-6 space-y-5">
              <div className="border-l-2 border-[#267653] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Daily Challenge: protect the streak first
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Never gamble on guess 3 or 4 in{" "}
                  <Link href="/" className="font-semibold text-[#267653] underline underline-offset-4">
                    Today&apos;s Daily Challenge
                  </Link>
                  . If you reach guess 7 with more than 15 words left, use a single built-in hint
                  or check{" "}
                  <Link
                    href="/hints"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Daily Hints
                  </Link>{" "}
                  to lock in the win without risking your UTC streak.
                </p>
              </div>

              <div className="border-l-2 border-[#E5A447] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Hard Mode (0 hints): pure 5-turn binary discipline
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  With 500 to 1,500 starting words in{" "}
                  <Link
                    href="/hard"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Hard Mode
                  </Link>
                  , treat turns 1 through 5 strictly as range-cutting probes. Any valid word near
                  the center—even an obscure plural—is far more valuable than trying to guess the
                  answer early.
                </p>
              </div>

              <div className="border-l-2 border-[#387AC1] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Time Attack (60s–180s): type fast, short midpoint words
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  In{" "}
                  <Link
                    href="/timed"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Time Attack
                  </Link>
                  , typing speed matters as much as perfection. Favor short 4- to 5-letter midpoint
                  words you can spell instantaneously rather than spending 10 seconds hunting for
                  the mathematically ideal 11-letter word.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 / FAQ */}
      <section
        aria-labelledby="sec-strategy-faq"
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
              id="sec-strategy-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Strategy questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={STRATEGY_FAQS} />
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/unlimited"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
              >
                Practice in Unlimited Mode
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#172D24] bg-white px-6 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
              >
                Back to Today&apos;s Daily
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/strategy" tone="surface" />
    </>
  );
}
