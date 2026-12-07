import type { Metadata } from "next";
import Link from "next/link";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Middle Word Game Strategy – Solve Puzzles in Fewer Guesses",
  description:
    "Master Middle Word Game with practical binary search tactics, prefix density tips, and distance-reading habits to win Daily and Hard puzzles consistently.",
  alternates: {
    canonical: "/strategy",
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://middlewordgame.win/" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Strategy",
      item: "https://middlewordgame.win/strategy",
    },
  ],
};

export default function StrategyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />

      <article className="mx-auto max-w-[820px] px-4 pt-8 sm:px-6 sm:pt-12">
        <span className="inline-block rounded-lg bg-[#F3F6F4] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#267653]">
          Tips &amp; Tactics
        </span>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#172D24] sm:text-4xl">
          Middle Word Game Strategy Guide
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4A6359] sm:text-lg">
          Because every guess returns an exact dictionary distance and direction, Middle Word Game
          rewards calm binary search over random guessing. Use these five tactics to cut your
          average score down to 5 or 6 guesses.
        </p>

        <div className="mt-8 space-y-6">
          <section className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              1. Cut the Range in Half on Guesses 1–3
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              In Classic mode you start with 100 to 300 candidate words. Aim near the alphabetical
              midpoint on your opening two guesses. Even if you miss, halving the dictionary window
              three times reduces 250 words to roughly 30—leaving 7 turns to pinpoint the target.
            </p>
          </section>

          <section className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              2. Account for Dense English Prefixes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              The English dictionary is not evenly spaced. Prefixes like <code>con-</code>,{" "}
              <code>pre-</code>, <code>re-</code>, <code>st-</code>, and <code>un-</code> pack
              hundreds of words into a tiny alphabetical slice, while letters after <code>k</code>{" "}
              or <code>v</code> can be sparse. Watch the <em>words between</em> counter after each
              guess to judge how dense your current prefix is.
            </p>
          </section>

          <section className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              3. Read Dictionary Distance Like a Radar
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              When your guess lands within <strong>10–15 words</strong> of the answer, remember that
              valid guesses include plurals and verb forms (<code>play</code>, <code>played</code>,{" "}
              <code>player</code>, <code>playing</code>, <code>plays</code>). One root family can
              easily span 5–8 dictionary indexes, so a distance of 10 often means you are just one or
              two root words away.
            </p>
          </section>

          <section className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              4. Remember the Answer Pool Is Everyday English
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              While our valid guess dictionary accepts ~79,500 words (so your probes almost always
              work), Daily and Classic answers are drawn strictly from common everyday English
              vocabulary. Once you narrow to a tight range, favor familiar words over obscure
              scientific or archaic terms.
            </p>
          </section>

          <section className="rounded-2xl border border-[#D5E1DA] bg-white p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              5. Save Hints for the Final Stretch
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359] sm:text-base">
              Avoid spending hints on turn 1 when boundaries are wide. If you wait until fewer than
              35 words remain, learning the exact word length often narrows the field to just two or
              three realistic answers.
            </p>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/unlimited"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
          >
            Test Your Strategy in Unlimited
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#172D24] bg-white px-6 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
          >
            Back to Today&apos;s Daily
          </Link>
        </div>
      </article>

      <ExploreMoreSection currentPath="/strategy" />
    </>
  );
}
