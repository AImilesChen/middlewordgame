import type { Metadata } from "next";
import Link from "next/link";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "About MiddleWordGame.win – Independent Word Puzzle Site",
  description:
    "Learn about MiddleWordGame.win, our original daily and unlimited alphabetical word puzzles, our open-source English dictionary attribution, and our independence notice.",
  alternates: {
    canonical: "/about",
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Middle Word Game", item: "https://middlewordgame.win/" },
    {
      "@type": "ListItem",
      position: 2,
      name: "About",
      item: "https://middlewordgame.win/about",
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />

      {/* ABOVE-THE-FOLD: Flush-left Editorial Masthead aligned to 1040px */}
      <section className="bg-white pb-12 pt-6 sm:pb-16 sm:pt-10">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-[740px]">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
                Our Story &amp; Standards —
              </p>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[50px]">
                About MiddleWordGame.win<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[18px]">
                <strong className="text-[#172D24]">MiddleWordGame.win</strong> is a free,
                browser-based English word puzzle site built for players who love fast alphabetical
                logic games. Open the page and start playing immediately—no account creation, no app
                downloads, and no clutter.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#1D5D41]"
                >
                  Play Today&apos;s Daily Puzzle →
                </Link>
                <Link
                  href="/how-to-play"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653] hover:bg-white"
                >
                  Read How to Play
                </Link>
              </div>
            </div>

            <div className="hidden h-22 w-22 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                Free
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-bold leading-none text-[#267653]">
                100%
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                in browser
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / INDEPENDENT SITE DISCLOSURE */}
      <section
        aria-labelledby="sec-about-independence"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Independence —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-about-independence"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              An independent puzzle site with original daily boards.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              MiddleWordGame.win is an independent game website. All daily schedules, puzzle
              selection algorithms, interface designs, and strategy guides on this site are original
              to MiddleWordGame.win. We are{" "}
              <strong className="text-[#172D24]">
                not affiliated with, endorsed by, or connected to PZL
              </strong>{" "}
              or any third-party Middle Word website. Our daily puzzles are unique to this site and
              will not match answers from third-party versions.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  365-Day UTC
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Original schedule
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Every daily puzzle unlocks globally at 00:00 UTC with frozen boundaries and
                  verifiable dictionary distances.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  Zero Sign-Up
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Local-first speed
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Core gameplay runs directly inside your browser so every guess validates in
                  milliseconds with zero paywalls.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-white p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  8 Play Modes
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Built for replay
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Daily, Unlimited, Easy, Hard, Time Attack, Archive, Friend Challenge, and an
                  in-browser Word Solver.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / DICTIONARY ATTRIBUTION & FEEDBACK */}
      <section
        aria-labelledby="sec-about-dictionary"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Dictionary —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-about-dictionary"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              Open-source SCOWL word list &amp; versioned fairness.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Our versioned <code>v1</code> English dictionary (79,576 valid guess words and curated
              everyday answer pools) is compiled from the open-source{" "}
              <strong className="text-[#172D24]">
                SCOWL (Spell Checker Oriented Word Lists)
              </strong>{" "}
              project (Copyright 2000–2016 Kevin Atkinson and contributors, via{" "}
              <code>wordlist-english</code>) with offensive-word filtering applied at build time.
              Words are strictly normalized to lowercase A–Z letters and frozen per dictionary
              version so every player sees the exact same word ordering and distance.
            </p>

            <div className="mt-7 border-l-2 border-[#267653] pl-5">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
                Have feedback or spotted a word issue?
              </h3>
              <p className="mt-1 text-base leading-relaxed text-[#4A6359]">
                We actively refine our word pools, mobile ergonomics, and accessibility. Send a note
                anytime via our{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  Contact page
                </Link>
                , or review our{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  Terms of Service
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/about" tone="surface" />
    </>
  );
}
