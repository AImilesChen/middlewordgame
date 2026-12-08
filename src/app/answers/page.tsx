import type { Metadata } from "next";
import Link from "next/link";
import { DailyAnswersClient, PastDailyAnswersClient } from "@/components/game/DailyAnswersClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Answer Today – Daily Middle Word Game Solution",
  description:
    "Check today's spoiler-protected Middle Word Answer and recent past daily solutions for MiddleWordGame.win's original Daily Middle Word Game.",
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
      "We keep today's solution behind a spoiler toggle so visitors looking for yesterday's answer or checking our recent archive never accidentally spoil their active Daily streak.",
  },
  {
    question: "When does today's Middle Word Answer update?",
    answer:
      "A new Daily Middle Word unlocks automatically every day at 00:00 UTC worldwide, and today's spoiler-protected solution card updates at the exact same moment.",
  },
  {
    question: "Can I see tomorrow's Middle Word Game answer early?",
    answer:
      "No. Future answers are never displayed before 00:00 UTC on their scheduled release day.",
  },
  {
    question: "Can I still play past puzzles whose answers are listed here?",
    answer:
      "Yes! Before revealing a past Middle Word Answer, open the Daily Archive (/archive) to play that exact UTC date yourself with full scoring and separate archive statistics.",
  },
  {
    question: "How can I get help without spoiling the full answer?",
    answer:
      "Use our 5-level Middle Word Hint Today page (/hints) to reveal just word length, vowel count, or outer letters, or enter your current boundaries into the Middle Word Solver (/solver) to see the optimal midpoint guess.",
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Full 1040px Spoiler-Safe Answer Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div className="max-w-[740px]">
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Middle Word Answer Today<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Official spoiler-protected solutions for MiddleWordGame.win&apos;s original Daily
                Middle Word Game—hidden by default so you only reveal what you want.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#E5A447] bg-[#FEF5E7] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#7A4B08]">
                Spoiler
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#7A4B08]">
                SAFE
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#7A4B08]">
                locked
              </span>
            </div>
          </div>

          <DailyAnswersClient />
        </div>
      </section>

      {/* 01 / RECENT PAST DAILY ANSWERS */}
      <section
        aria-labelledby="sec-past-answers"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Past Answers —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-past-answers"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Recent past daily solutions, locked until you click.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Review yesterday&apos;s answer or catch up on the past two weeks without spoiling
              today&apos;s live puzzle. Future UTC dates are never published early.
            </p>

            <PastDailyAnswersClient />
          </div>
        </div>
      </section>

      {/* 02 / INDEPENDENT DAILY POLICY */}
      <section
        aria-labelledby="sec-answers-policy"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Official Policy —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-answers-policy"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Verified answers for MiddleWordGame.win only.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Every <strong className="text-[#172D24]">Middle Word Answer</strong> shown on this
              page is pulled directly from our frozen 365-day Daily Middle Word Game calendar
              (dictionary version <code>v1</code>, 79,576 English words) and resets globally at{" "}
              <strong className="text-[#172D24]">00:00 UTC</strong>. Because we are an independent
              puzzle site, these solutions will not match PZL or other third-party word games.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  00:00 UTC
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Global daily reset
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Every player worldwide gets the exact same corridor and hidden word on the same
                  UTC date.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  Dict v1
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Frozen word list
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Past answers never shift or drift because every daily schedule locks to our
                  versioned dictionary.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  Zero leaks
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Future dates hidden
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Only today&apos;s active puzzle and recent past dates are ever accessible on this
                  page.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / TURN A MISS INTO MASTERY */}
      <section
        aria-labelledby="sec-answers-practice"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Next Steps —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-answers-practice"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Turn a missed puzzle into a sharper streak.
            </h2>

            <div className="mt-6 space-y-5">
              <div className="border-l-2 border-[#267653] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Want a nudge before a full spoiler tomorrow?
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Start with our 5-level{" "}
                  <Link
                    href="/hints"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Middle Word Hint Today
                  </Link>{" "}
                  page. Seeing just the letter count or outer first-and-last letters usually unlocks
                  the word while keeping the satisfaction of solving it yourself.
                </p>
              </div>

              <div className="border-l-2 border-[#387AC1] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  See the exact optimal midpoint path
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Most missed rounds happen when guesses hug one side of the corridor instead of
                  bisecting the center. Paste today&apos;s starting boundaries into our{" "}
                  <Link
                    href="/solver"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Middle Word Solver
                  </Link>{" "}
                  to inspect the exact median word at every step.
                </p>
              </div>

              <div className="border-l-2 border-[#E5A447] pl-5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Build binary-search instincts without risking your Daily streak
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                  Practice endless boards in{" "}
                  <Link
                    href="/unlimited"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Unlimited Mode
                  </Link>
                  , replay past dates in the{" "}
                  <Link
                    href="/archive"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Daily Archive
                  </Link>
                  , or read our{" "}
                  <Link
                    href="/strategy"
                    className="font-semibold text-[#267653] underline underline-offset-4"
                  >
                    Winning Strategy Guide
                  </Link>{" "}
                  to cut your average score down to 5–6 guesses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / FAQ */}
      <section
        aria-labelledby="sec-answers-faq"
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
              id="sec-answers-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Daily Answers questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={ANSWERS_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/answers" tone="surface" />
    </>
  );
}
