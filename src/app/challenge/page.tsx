import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChallengeClient } from "@/components/game/ChallengeClient";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";
import { FaqAccordion, type FaqItem } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  title: "Middle Word Friend Challenge – 1v1 Seeded Word Game Link",
  description:
    "Create a spoiler-free Middle Word Friend Challenge link and send it to a friend. Both players solve the exact same Middle Word Game puzzle and compare guesses, hints, and speed.",
  alternates: { canonical: "/challenge" },
};

const CHALLENGE_FAQS: FaqItem[] = [
  {
    question: "Does a Friend Challenge link reveal the hidden word in the URL?",
    answer:
      "Never. The Friend Challenge link encodes only a deterministic puzzle seed, difficulty tier, dictionary version, and optional challenger score—never the target word or boundaries themselves.",
  },
  {
    question: "Should I play the puzzle first or send the link right away?",
    answer:
      "Both work! If you solve the board first and then click Copy Link + Score (or Share), your friend sees your exact guesses, hints, and time as a score to beat—and gets an automatic 1v1 win/loss verdict when they finish. If you copy the link before playing, you both race the same fresh board simultaneously.",
  },
  {
    question: "How is the winner decided in a Middle Word Friend Challenge?",
    answer:
      "Both players solve the exact same Middle Word Game boundaries and hidden word. Results are ranked in strict order: solved vs. missed, fewer guesses, fewer hints used, and faster completion time.",
  },
  {
    question: "Do we need to be online at the same time or create an account?",
    answer:
      "No. Friend Challenge is 100% asynchronous and requires zero sign-up—finish your round whenever you like, send the link over WhatsApp, Discord, X, or Telegram, and let your friend play on their own schedule.",
  },
  {
    question: "Can we challenge each other on Easy or Hard difficulty?",
    answer:
      "Yes. Pick Easy (30–80 words, 12 guesses, 3 hints), Classic (100–300 words, 10 guesses, 2 hints), or Hard (500–1,500 words, 10 guesses, zero hints) right at the top of the challenge board before sharing your link.",
  },
  {
    question: "Does Friend Challenge affect my Daily Middle Word streak?",
    answer:
      "No. Friend Challenge rounds never overwrite or interrupt your live UTC Daily Challenge streak.",
  },
];

const TIE_BREAKER_ROWS = [
  {
    priority: "1st",
    metric: "Outcome",
    rule: "Solving the hidden word always beats running out of guesses or giving up.",
  },
  {
    priority: "2nd",
    metric: "Guesses Used",
    rule: "If both players solve the puzzle, fewer total guesses wins (e.g., 4/10 beats 5/10).",
  },
  {
    priority: "3rd",
    metric: "Hints Used",
    rule: "If guesses are tied, an unassisted solve (0 hints) beats an assisted solve.",
  },
  {
    priority: "4th",
    metric: "Solve Time",
    rule: "If outcome, guesses, and hints are all equal, the faster completion time wins.",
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
      name: "Friend Challenge",
      item: "https://middlewordgame.win/challenge",
    },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: CHALLENGE_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function ChallengePage() {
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

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead + Full 1040px Challenge Stage */}
      <section className="bg-white pb-10 pt-5 sm:pb-12 sm:pt-7">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[46px]">
                Friend Challenge<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#4A6359] sm:text-base">
                Play a seeded puzzle and share a spoiler-free 1v1 link so friends face the exact
                same word and boundaries.
              </p>
            </div>

            <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[8px] font-bold uppercase tracking-widest text-[#4A6359]">
                Match
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#267653]">
                1 vs 1
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                seeded
              </span>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="rounded-3xl border border-[#D5E1DA] bg-white p-5 shadow-sm">
                <div className="flex min-h-[420px] items-center justify-center rounded-2xl bg-[#F3F6F4] p-8 text-sm text-[#4A6359]">
                  Loading Friend Challenge…
                </div>
              </div>
            }
          >
            <ChallengeClient />
          </Suspense>
        </div>
      </section>

      {/* 01 / HOW 1V1 WORKS */}
      <section
        aria-labelledby="sec-challenge-how"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / How 1v1 Works —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-challenge-how"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Same word, same boundaries—no accounts or lobbies.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Pick Easy, Classic, or Hard, play a seeded{" "}
              <strong className="text-[#172D24]">Middle Word Game</strong> board, and share your
              challenge link on WhatsApp, Discord, Telegram, or X. When your friend opens it, our
              deterministic generator recreates the identical boundaries and hidden word from our{" "}
              <code>v1</code> 79,576-word dictionary—without ever putting the answer in the URL.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Spoiler-proof links
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  URLs contain only an encoded seed and optional score summary—never the hidden
                  word.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Play on your schedule
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Completely asynchronous 1v1—send your score now and let friends play minutes or
                  days later.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Instant 1v1 scorecard
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Automatic head-to-head winner verdict plus a downloadable 1080×1080 PNG score card
                  and one-click rematch.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / TWO WAYS TO PLAY & TIE-BREAKER TABLE */}
      <section
        aria-labelledby="sec-challenge-rules"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Match Rules —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-challenge-rules"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Two ways to challenge friends &amp; how winners are ranked.
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  Mode A · Set the Score
                </span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Play first, then send your gauntlet
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Finish the board yourself first, then click <strong>Share Challenge</strong>. Your
                  guesses, hints, and solve time ride along in the link so your friend gets an
                  automatic 1v1 verdict when they finish.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1D5694]">
                  Mode B · Live Race
                </span>
                <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                  Copy invite link before guessing
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A6359]">
                  Click <strong>Copy Invite Link</strong> immediately on a fresh board and drop it
                  in your group chat so everyone opens the exact same starting boundaries at once.
                </p>
              </div>
            </div>

            <div className="mt-7 overflow-x-auto rounded-2xl border border-[#D5E1DA] bg-white shadow-xs">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[#D5E1DA] bg-[#F3F6F4] text-xs font-bold uppercase tracking-wider text-[#172D24]">
                    <th className="px-4 py-3.5">Priority</th>
                    <th className="px-4 py-3.5">Tie-Breaker</th>
                    <th className="px-4 py-3.5">How Winner Is Decided</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EDE8]">
                  {TIE_BREAKER_ROWS.map((row) => (
                    <tr key={row.priority} className="transition hover:bg-[#F3F6F4]/60">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#267653]">
                        {row.priority}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#172D24]">{row.metric}</td>
                      <td className="px-4 py-3.5 text-[#4A6359]">{row.rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-5 text-sm text-[#4A6359]">
              Want to compare today&apos;s global shared puzzle instead? Play{" "}
              <Link
                href="/"
                className="font-semibold text-[#267653] underline underline-offset-4"
              >
                Today&apos;s Daily Middle Word Game
              </Link>{" "}
              or try{" "}
              <Link
                href="/timed"
                className="font-semibold text-[#267653] underline underline-offset-4"
              >
                Time Attack
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* 03 / FAQ */}
      <section
        aria-labelledby="sec-challenge-faq"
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
              id="sec-challenge-faq"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Friend Challenge questions, answered.
            </h2>
            <div className="mt-6">
              <FaqAccordion items={CHALLENGE_FAQS} />
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/challenge" tone="white" />
    </>
  );
}
