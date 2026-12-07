import type { Metadata } from "next";
import Link from "next/link";
import { DailyAnswersClient } from "@/components/game/DailyAnswersClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Answer Today – Daily Middle Word Game Solution",
  description:
    "Check today's spoiler-protected Middle Word Answer and recent past daily solutions for MiddleWordGame.win's original Middle Word Game.",
  alternates: { canonical: "/answers" },
};

const ANSWERS_FAQS: FaqItem[] = [
  {
    question: "Is this the Middle Word Answer for MiddleWordGame.win or PZL?",
    answer:
      "Every Middle Word Answer published on this page belongs strictly to MiddleWordGame.win's original Daily Middle Word Game. We are an independent site and are not affiliated with PZL or other third-party puzzle sites.",
  },
  {
    question: "Why is today's Middle Word Answer hidden by default?",
    answer:
      "We keep today's solution behind a spoiler toggle so visitors looking for yesterday's answer or checking our puzzle archive never accidentally spoil their active Daily streak.",
  },
  {
    question: "Can I see tomorrow's Middle Word Game answer early?",
    answer:
      "No. Future answers are never displayed before 00:00 UTC on their scheduled release day.",
  },
  {
    question: "Can I still play past puzzles whose answers are listed here?",
    answer:
      "Yes! Before revealing a past Middle Word Answer, open the Middle Word Archive (/archive) to play that exact date yourself.",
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
      name: "Middle Word Answer Today",
      item: "https://middlewordgame.win/answers",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ANSWERS_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function AnswersPage() {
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
        <div className="mx-auto max-w-[720px] text-center">
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]">
            Middle Word Answer Today
          </h1>
          <p className="mt-2 text-base text-[#4A6359]">
            Official spoiler-protected solutions for MiddleWordGame.win&apos;s original Daily Middle
            Word Game. Click reveal only when you are ready to see today&apos;s Middle Word Answer.
          </p>
        </div>

        <div className="mt-6">
          <DailyAnswersClient />
        </div>
      </section>

      <section className="mt-14 border-y border-[#E5EDE8] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#267653]">
              Independent Daily Policy
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
              Verified Answers for MiddleWordGame.win Only
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Every <strong className="text-[#172D24]">Middle Word Answer</strong> shown above is
              pulled directly from our frozen 365-day Daily Middle Word Game calendar (dictionary
              version <code>v1</code>) and resets globally at 00:00 UTC.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              If you would rather work out today&apos;s hidden word without a full spoiler, start
              with our step-by-step{" "}
              <Link href="/hints" className="font-semibold text-[#267653] underline">
                Middle Word Hint Today
              </Link>{" "}
              page, or keep practicing in{" "}
              <Link href="/unlimited" className="font-semibold text-[#267653] underline">
                Middle Word Unlimited
              </Link>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1DA] bg-white p-6 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1D5694]">
              Why You Might Have Missed It
            </span>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Turn a Miss Into Practice
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Most missed Middle Word Game rounds happen when guesses hug one side of the corridor
              instead of bisecting the center. Try pasting today&apos;s starting boundaries into our{" "}
              <Link href="/solver" className="font-semibold text-[#267653] underline">
                Middle Word Solver
              </Link>{" "}
              to see the exact optimal midpoint path.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1120px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Middle Word Answer FAQ
          </h2>
          <div className="mt-4">
            <FaqAccordion items={ANSWERS_FAQS} />
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/answers" />
    </div>
  );
}
