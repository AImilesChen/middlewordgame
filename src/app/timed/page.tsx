import type { Metadata } from "next";
import Link from "next/link";
import { TimedBoardClient } from "@/components/game/TimedBoardClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Timed Middle Word Game – 60s, 120s & 180s Time Attack",
  description:
    "Race the clock in Middle Word Game Time Attack. Pick a 60, 120, or 180-second countdown, solve Classic alphabetical word ranges in 10 guesses, and set your fastest solve time.",
  alternates: { canonical: "/timed" },
};

const TIMED_FAQS: FaqItem[] = [
  {
    question: "How does Middle Word Time Attack work?",
    answer:
      "Choose 60, 120, or 180 seconds and click Start Time Attack. Your opening alphabetical boundaries stay hidden until the clock starts. You solve a Classic Middle Word Game puzzle (100–300 candidates, 10 guesses), and the round ends as soon as you find the hidden word, run out of guesses, or hit 0:00.",
  },
  {
    question: "Does the Time Attack clock pause if I switch browser tabs or refresh?",
    answer:
      "No. Time Attack stores an absolute UTC deadline the moment you click Start. Switching tabs, minimizing the window, or refreshing the browser never pauses or resets your countdown, keeping every personal best time fair.",
  },
  {
    question: "Are Time Attack records tracked separately from Daily and Unlimited?",
    answer:
      "Yes. Your Time Attack win rate, streaks, and fastest solve time for each duration (60s, 120s, and 180s) are stored separately in the Timed tab inside the Stats modal and never affect your Daily Challenge streak.",
  },
  {
    question: "Do typos or out-of-range guesses cost turns in Time Attack?",
    answer:
      "Invalid words, duplicates, and guesses outside your current earlier/later boundaries never cost a guess, though the countdown clock keeps running—so fast, accurate typing gives you a clear edge.",
  },
  {
    question: "Can I use hints during a Time Attack sprint?",
    answer:
      "Yes. Each Time Attack round uses the Classic ruleset with up to 2 progressive hints (word length and opening/ending letter). Using hints still counts as a win and marks the round as assisted on your share card.",
  },
  {
    question: "Which Time Attack duration should beginners start with?",
    answer:
      "Start with 180 seconds (3 minutes) to get comfortable reading alphabetical distances under a live clock, move to 120 seconds once you average 5–6 guesses, and attempt 60-second Blitz when you can split word corridors instinctively.",
  },
];

const TIMED_TIERS = [
  {
    tier: "60s Blitz",
    clock: "1:00",
    pace: "~8–10 sec / guess",
    bestFor: "Veteran players & speed-run records",
    strategy: "Instant 4–5 letter midpoint guesses, zero hesitation",
  },
  {
    tier: "120s Standard Sprint",
    clock: "2:00",
    pace: "~15–20 sec / guess",
    bestFor: "Daily players ready for time pressure",
    strategy: "Clean binary search with 2-second distance checks",
  },
  {
    tier: "180s Endurance",
    clock: "3:00",
    pace: "~25–30 sec / guess",
    bestFor: "First-time timed players & warm-ups",
    strategy: "Methodical halving with time to verify prefixes",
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
      name: "Time Attack",
      item: "https://middlewordgame.win/timed",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: TIMED_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function TimedModePage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Full 1040px Timed Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Time Attack<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Pick 60, 120, or 180 seconds and solve a Classic alphabetical board before the
                countdown hits zero.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#E5A447] bg-[#FEF5E7] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#7A4B08]">
                Sprint
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#7A4B08]">
                60s
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#7A4B08]">
                to 180s
              </span>
            </div>
          </div>

          <TimedBoardClient />
        </div>
      </section>

      {/* 01 / HOW TIME ATTACK WORKS */}
      <section
        aria-labelledby="sec-timed-rules"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / How It Works —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-timed-rules"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              A real-time speed-run version of Middle Word Game.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              <strong className="text-[#172D24]">Middle Word Time Attack</strong> turns the calm
              alphabetical deduction of the{" "}
              <Link href="/" className="font-semibold text-[#267653] underline underline-offset-4">
                Daily Middle Word Game
              </Link>{" "}
              into an adrenaline-filled speed puzzle. Every board uses the same fair Classic
              ruleset—100 to 300 dictionary entries between your opening boundaries, 10 guesses, and
              our 79,576-word English dictionary—while adding a strict live countdown.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Hidden until Start
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Opening boundary words stay concealed until you click Start so no one can
                  pre-plan their first guess before the clock ticks.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Anti-pause deadline
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  The timer anchors to an absolute UTC timestamp—switching tabs or refreshing never
                  freezes the clock.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Best-time leaderboards
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Personal fastest solve times are saved separately for 60s, 120s, and 180s inside
                  your Timed Stats panel.
                </p>
              </div>
            </div>

            {/* Concrete Alphabetical Rule Example */}
            <div className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                Alphabetical Order Rule · Quick Example
              </p>
              <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                Every guess must fall strictly between the two words in A–Z dictionary order
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                Compare letters from left to right just like looking up a word in an English
                dictionary. For example, if your boundaries are{" "}
                <strong className="text-[#172D24]">REVAMPS</strong> and{" "}
                <strong className="text-[#172D24]">REVOKED</strong>:
              </p>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
                <li>
                  <span className="font-bold text-[#267653]">✓ Valid guesses:</span>{" "}
                  <strong className="text-[#172D24]">reveal</strong>,{" "}
                  <strong className="text-[#172D24]">revenge</strong>,{" "}
                  <strong className="text-[#172D24]">review</strong>,{" "}
                  <strong className="text-[#172D24]">revise</strong> — all share the{" "}
                  <code>rev-</code> prefix and fall between <code>reva…</code> and{" "}
                  <code>revo…</code>.
                </li>
                <li>
                  <span className="font-bold text-[#B42318]">✕ Out of range (0 turns lost):</span>{" "}
                  <strong className="text-[#172D24]">reach</strong> comes alphabetically{" "}
                  <em>before</em> <code>revamps</code> (<code>a</code> comes before <code>v</code>),
                  so the board blocks it without costing a guess.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / SPRINT TIERS COMPARISON */}
      <section
        aria-labelledby="sec-timed-tiers"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Sprint Tiers —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-timed-tiers"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Choose your clock: 60s, 120s, or 180s.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              All three durations draw from the exact same Classic answer pool (9,449 everyday
              English words), so your speed score reflects pure alphabetical reflexes rather than
              luckier word lists.
            </p>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Sprint Mode</th>
                    <th className="px-4 py-3.5">Clock</th>
                    <th className="px-4 py-3.5">Target Pace</th>
                    <th className="px-4 py-3.5">Best For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {TIMED_TIERS.map((row) => (
                    <tr key={row.tier} className="transition hover:bg-[#F3F6F4]/60">
                      <td className="px-4 py-4 font-bold text-[#172D24]">{row.tier}</td>
                      <td className="px-4 py-4 font-mono text-xs font-bold text-[#267653] sm:text-sm">
                        {row.clock}
                      </td>
                      <td className="px-4 py-4 text-[#4A6359]">{row.pace}</td>
                      <td className="px-4 py-4 text-[#4A6359]">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / SPEED-RUN STRATEGY */}
      <section
        aria-labelledby="sec-timed-strategy"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Speed Strategy —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-timed-strategy"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Four habits for winning 60-second Time Attack.
            </h2>

            <ol className="mt-6 space-y-5">
              <li className="border-l-2 border-[#267653] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  1. Favor fast 4–5 letter anchor words early
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Never spend 12 seconds searching your memory for a clever 9-letter midpoint when
                  a simple word like <em>camp</em>, <em>mint</em>, or <em>port</em> splits the
                  alphabetical range in two seconds flat.
                </p>
              </li>

              <li className="border-l-2 border-[#387AC1] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  2. Read the dictionary distance jump, not just the arrow
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  If your guess lands 90 words away inside a 180-word span, jump aggressively toward
                  the far boundary. Once distance drops under 10 words, stay on the exact same
                  three-letter prefix and scan plurals or verb endings rapidly.
                </p>
              </li>

              <li className="border-l-2 border-[#E5A447] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  3. Spend a hint decisively under 20 seconds
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  When the countdown flashes red with 15–20 words still left between boundaries,
                  revealing the exact letter count or starting letter immediately eliminates 80% of
                  dead ends and saves your streak.
                </p>
              </li>

              <li className="border-l-2 border-[#172D24] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  4. Warm up untimed before chasing a personal best
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Play two quick boards in{" "}
                  <Link
                    href="/unlimited"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Middle Word Unlimited
                  </Link>{" "}
                  or review our{" "}
                  <Link
                    href="/strategy"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Binary Search Strategy Guide
                  </Link>{" "}
                  so midpoint jumps feel automatic before starting a 60-second clock.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* 04 / FAQ */}
      <section
        aria-labelledby="sec-timed-faq"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              04 / FAQ —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-timed-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Time Attack questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={TIMED_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/timed" tone="surface" />
    </>
  );
}
