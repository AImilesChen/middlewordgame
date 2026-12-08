import type { Metadata } from "next";
import Link from "next/link";
import { TimedBoardClient } from "@/components/game/TimedBoardClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Timed Middle Word Game – 60s, 120s & 180s Time Attack",
  description:
    "Race the clock in Middle Word Game Time Attack. Pick a 60, 120, or 180-second countdown, solve Classic alphabetical word ranges in 10 guesses, and set your fastest time.",
  alternates: { canonical: "/timed" },
};

const TIMED_FAQS: FaqItem[] = [
  {
    question: "How does Middle Word Time Attack work?",
    answer:
      "Choose 60, 120, or 180 seconds and click Start Time Attack. You solve a Classic Middle Word Game puzzle (100–300 candidates, 10 guesses), and the round ends as soon as you find the word, use all 10 guesses, or run out of time.",
  },
  {
    question: "Does the Time Attack clock pause if I switch browser tabs?",
    answer:
      "No. Time Attack enforces an absolute UTC deadline once started, so switching tabs or refreshing the page will never reset or pause your countdown.",
  },
  {
    question: "Are Time Attack records tracked separately from Daily and Unlimited?",
    answer:
      "Yes. Your Time Attack win rate, streaks, and fastest solve time for each duration (60s, 120s, and 180s) are stored in their own Timed tab inside the Stats modal.",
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Timed Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Time Attack<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Pick 60, 120, or 180 seconds and solve a Classic board before the countdown hits
                zero.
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

      {/* 01 / SPEED-RUN RULES */}
      <section
        aria-labelledby="sec-timed-rules"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Speed-Run Rules —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-timed-rules"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Beat the clock on a live UTC countdown.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              <strong className="text-[#172D24]">Middle Word Time Attack</strong> adds high-tempo
              pressure to the classic alphabetical deduction loop. Boundaries stay hidden until you
              click Start, and your countdown runs continuously against an absolute deadline so
              every personal best time is fair and comparable.
            </p>

            <div className="mt-7 rounded-2xl border border-[#D5E1DA] bg-white p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                How to win 60-second Time Attack
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                Type short, high-frequency midpoint words on your first three guesses—never waste 10
                seconds thinking of an obscure word when a fast 4-letter guess splits the range just
                as well. Prefer untimed practice first? Play{" "}
                <Link
                  href="/unlimited"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  Middle Word Unlimited
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / FAQ */}
      <section
        aria-labelledby="sec-timed-faq"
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
