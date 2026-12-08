import type { Metadata } from "next";
import Link from "next/link";
import { ExploreMoreSection } from "@/components/sections/ExploreMoreSection";

export const metadata: Metadata = {
  title: "Contact – MiddleWordGame.win",
  description:
    "Contact MiddleWordGame.win for bug reports, dictionary suggestions, feedback, or privacy inquiries.",
  alternates: {
    canonical: "/contact",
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
      name: "Contact",
      item: "https://middlewordgame.win/contact",
    },
  ],
};

export default function ContactPage() {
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
                Support &amp; Feedback —
              </p>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[50px]">
                Contact Us<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[18px]">
                Have a question, spotted a missing everyday English word, or want to report a bug?
                Send us an email directly and we will review it carefully.
              </p>
            </div>

            <div className="hidden h-22 w-22 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                Inbox
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#267653]">
                DIRECT
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                support
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / DIRECT EMAIL */}
      <section
        aria-labelledby="sec-contact-email"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Direct Email —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-contact-email"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              One inbox for support, word lists, and privacy.
            </h2>

            <div className="mt-6 rounded-2xl border border-[#D5E1DA] bg-white p-6 shadow-xs sm:p-7">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                Support, Feedback &amp; Privacy
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#4A6359]">
                Reach us for bug reports, dictionary suggestions, gameplay feedback, GDPR/CCPA
                privacy requests, and copyright or SCOWL attribution questions.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="mailto:hello@middlewordgame.win"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#1D5D41]"
                >
                  hello@middlewordgame.win
                </a>
                <Link
                  href="/"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-5 text-sm font-bold text-[#172D24] transition hover:border-[#267653] hover:bg-white"
                >
                  ← Back to Middle Word Game
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / BUG REPORT CHECKLIST */}
      <section
        aria-labelledby="sec-contact-tips"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Helpful Details —
            </p>
          </div>

          <div className="max-w-[740px]">
            <h2
              id="sec-contact-tips"
              className="font-[family-name:var(--font-display)] text-[30px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[38px]"
            >
              What to include when reporting a bug.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[17px]">
              Including three quick details helps us reproduce and fix issues on the first reply:
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  01 · Device
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Browser &amp; OS
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  For example: iPhone Safari, Android Chrome, or Desktop Firefox.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  02 · Mode
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  Game mode &amp; tier
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Let us know if it occurred in Daily, Unlimited, Hard, Archive, Time Attack, or
                  Solver.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#267653]">
                  03 · Date / Word
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#172D24]">
                  UTC date or word
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A6359]">
                  Include the UTC date for Daily puzzles or the exact word if suggesting a
                  dictionary update.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ExploreMoreSection currentPath="/contact" tone="surface" />
    </>
  );
}
