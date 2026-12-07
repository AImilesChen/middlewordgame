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
        <div className="mx-auto max-w-[680px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Time Attack
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Pick 60, 120, or 180 seconds and solve a Classic Middle Word Game puzzle before time or
            guesses run out. Fastest Time Attack wins are tracked per duration.
          </p>
        </div>

        <div className="mt-5">
          <TimedBoardClient />
        </div>
      </section>

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#7A4B08]">
              Speed-Run Rules
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Beat the Clock in Timed Middle Word Game
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              <strong className="text-[#172D24]">Middle Word Time Attack</strong> adds high-tempo
              pressure to the classic alphabetical deduction loop. Boundaries stay hidden until you
              click Start, and your countdown runs continuously against an absolute deadline so
              every personal best time is fair and comparable.
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Speed Tips
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              How to Win 60s Time Attack
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Type short, high-frequency midpoint words on your first three guesses—never waste 10
              seconds thinking of an obscure word when a fast 4-letter guess splits the range just
              as well. Prefer untimed practice first? Play{" "}
              <Link href="/unlimited" className="font-semibold text-[#267653] underline">
                Middle Word Unlimited
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Time Attack FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={TIMED_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/timed" />
    </div>
  );
}
