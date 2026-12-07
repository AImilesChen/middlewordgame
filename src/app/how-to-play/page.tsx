import type { Metadata } from "next";
import Link from "next/link";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "How to Play Middle Word Game – Rules & Example",
  description:
    "Learn how to play Middle Word Game in 60 seconds. Understand alphabetical boundaries, dictionary distance, hints, and input protection rules.",
  alternates: {
    canonical: "/how-to-play",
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
      name: "How to Play",
      item: "https://middlewordgame.win/how-to-play",
    },
  ],
};

export default function HowToPlayPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />

      <article className="mx-auto max-w-[820px] px-4 pt-8 sm:px-6 sm:pt-12">
        <span className="inline-block rounded-lg bg-[#F3F6F4] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#267653]">
          Official Guide
        </span>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#172D24] sm:text-4xl">
          How to Play Middle Word Game
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4A6359] sm:text-lg">
          Middle Word Game is a fast alphabetical deduction puzzle. You start with two English
          boundary words and track down the hidden target word between them before your guesses run
          out.
        </p>

        {/* Core Rules */}
        <section className="mt-8 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            The Core Rules
          </h2>
          <ol className="list-decimal space-y-3 pl-5 text-base leading-relaxed text-[#4A6359]">
            <li>
              <strong className="text-[#172D24]">Every guess must sit inside the boundaries:</strong>{" "}
              Your word must come strictly after the earlier boundary and strictly before the later
              boundary in standard A–Z alphabetical order.
            </li>
            <li>
              <strong className="text-[#172D24]">Distance equals dictionary steps:</strong> After
              each valid guess, you see the exact number of words separating your guess from the
              hidden word in our sorted 79,576-word English dictionary—plus whether the answer is{" "}
              <span className="font-semibold text-[#1D5694]">later</span> or{" "}
              <span className="font-semibold text-[#7A4B08]">earlier</span>.
            </li>
            <li>
              <strong className="text-[#172D24]">Boundaries automatically tighten:</strong> If the
              answer is later than your guess, your guess becomes the new earlier boundary. If the
              answer is earlier, your guess becomes the new later boundary.
            </li>
            <li>
              <strong className="text-[#172D24]">Mistakes never cost a turn:</strong> Typos,
              words not in the dictionary, duplicate guesses, and out-of-range guesses are rejected
              without deducting a guess.
            </li>
          </ol>
        </section>

        {/* Worked Example */}
        <section className="mt-10 rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            Worked Example
          </h2>
          <p className="mt-2 text-sm text-[#4A6359]">
            Suppose your starting boundaries are <strong>boy</strong> and <strong>brawny</strong>{" "}
            (164 candidate words between them):
          </p>
          <div className="mt-4 space-y-2.5 text-sm">
            <div className="rounded-xl bg-white p-3.5">
              <div className="font-bold text-[#172D24]">Guess 1: branch</div>
              <p className="mt-1 text-[#4A6359]">
                Feedback: <span className="font-semibold text-[#7A4B08]">Answer is earlier</span> ·{" "}
                31 words away. Your window shrinks to <strong>boy → branch</strong>.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3.5">
              <div className="font-bold text-[#172D24]">Guess 2: braid</div>
              <p className="mt-1 text-[#4A6359]">
                Feedback: <span className="font-semibold text-[#1D5694]">Answer is later</span> ·{" "}
                5 words away. Now you know the hidden word is just 5 dictionary entries after{" "}
                <em>braid</em>!
              </p>
            </div>
            <div className="rounded-xl border border-[#267653] bg-[#E8F5EE] p-3.5">
              <div className="font-bold text-[#267653]">Guess 3: brains — Exact match!</div>
              <p className="mt-1 text-[#172D24]">
                Solved in 3 guesses with zero hints.
              </p>
            </div>
          </div>
        </section>

        {/* Hints & Timing */}
        <section className="mt-10 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#172D24]">
            Hints, Streaks, and Timing
          </h2>
          <ul className="list-disc space-y-2.5 pl-5 text-base leading-relaxed text-[#4A6359]">
            <li>
              <strong className="text-[#172D24]">Free Hints:</strong> Easy gives 3 hints, Classic
              (and Daily) gives 2 hints, and Hard disables hints. Hints reveal useful clues like
              first letter, word length, or opening letters without costing a guess—though games
              using hints are tagged <em>assisted</em>.
            </li>
            <li>
              <strong className="text-[#172D24]">Timer:</strong> Starts on your first valid guess
              and keeps running accurately even if you refresh the page.
            </li>
            <li>
              <strong className="text-[#172D24]">Daily Streaks:</strong> Win consecutive UTC Daily
              Challenges to build your streak. Missing a UTC day or losing resets your current
              streak to zero.
            </li>
          </ul>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
          >
            Play Today&apos;s Daily Puzzle
          </Link>
          <Link
            href="/unlimited"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#172D24] bg-white px-6 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
          >
            Practice in Unlimited Mode
          </Link>
        </div>
      </article>

      <ExploreMoreSection currentPath="/how-to-play" />
    </>
  );
}
