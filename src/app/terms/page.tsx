import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service – MiddleWordGame.win",
  description:
    "Terms of Service for MiddleWordGame.win, including acceptable use, intellectual property, trademark non-affiliation notice, and service disclaimers.",
  alternates: {
    canonical: "/terms",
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
      name: "Terms of Service",
      item: "https://middlewordgame.win/terms",
    },
  ],
};

export default function TermsPage() {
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
                Legal &amp; Guidelines —
              </p>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[50px]">
                Terms of Service<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-3 font-mono text-xs font-semibold text-[#4A6359]">
                Last updated: December 6, 2026
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[18px]">
                MiddleWordGame.win provides a free, browser-based English alphabetical word guessing
                game with Daily, Unlimited, Archive, Time Attack, Friend Challenge, and Solver
                modes. By accessing or using MiddleWordGame.win, you agree to these Terms of
                Service.
              </p>
            </div>

            <div className="hidden h-22 w-22 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                Terms
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#267653]">
                CLEAR
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                use policy
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / SERVICE & ACCEPTABLE USE */}
      <section
        aria-labelledby="sec-terms-use"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Service &amp; Use —
            </p>
          </div>

          <div className="max-w-[740px] space-y-8 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-terms-use"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                1. Service Description &amp; 2. Acceptable Use
              </h2>
              <p className="mt-3">
                MiddleWordGame.win is provided free of charge for personal, non-commercial browser
                play. When using the site, you agree not to:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>
                  Disrupt, overload, or attempt unauthorized access to the site or its
                  infrastructure.
                </li>
                <li>
                  Use automated scraping or denial-of-service scripts against MiddleWordGame.win.
                </li>
                <li>
                  Misrepresent yourself as affiliated with MiddleWordGame.win or copy site branding.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / IP & TRADEMARK NOTICE */}
      <section
        aria-labelledby="sec-terms-ip"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / IP &amp; Notice —
            </p>
          </div>

          <div className="max-w-[740px] space-y-8 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-terms-ip"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                3. Intellectual Property &amp; Open-Source Data
              </h2>
              <p className="mt-3">
                Original site code, visual design, puzzle schedules, and written guides are owned by
                MiddleWordGame.win. Our underlying English word list is compiled from the
                open-source SCOWL word list project under its permissive license terms. You are
                welcome to share screenshots, videos, and spoiler-free score cards of your gameplay
                on social media.
              </p>
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[28px]">
                4. Independent Site &amp; Trademark Notice
              </h2>
              <p className="mt-2">
                MiddleWordGame.win is an independent game website. PZL and any other third-party
                product names, logos, or brands mentioned descriptively are trademarks or registered
                trademarks of their respective owners. Use of these names does not imply affiliation
                or endorsement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / DISCLAIMERS, CHANGES & CONTACT (#F3F6F4 alternating into white Footer) */}
      <section
        aria-labelledby="sec-terms-disclaimers"
        className="-mb-16 border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Disclaimers —
            </p>
          </div>

          <div className="max-w-[740px] space-y-8 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-terms-disclaimers"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                5. Disclaimer of Warranties &amp; Limitation of Liability
              </h2>
              <p className="mt-3">
                THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT
                WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. Because gameplay progress is stored
                locally in your browser, we cannot guarantee uninterrupted availability or recovery
                of locally saved streaks if your browser storage is cleared. To the fullest extent
                permitted by law, MiddleWordGame.win shall not be liable for any indirect,
                incidental, or consequential damages arising from use of the site.
              </p>
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[28px]">
                6. Changes &amp; Contact
              </h2>
              <p className="mt-2">
                We may update the game, dictionary versions, or these Terms from time to time.
                Continued use of the site after updates constitutes acceptance of the revised Terms.
                Questions may be directed to{" "}
                <a
                  href="mailto:hello@middlewordgame.win"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  hello@middlewordgame.win
                </a>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#267653] px-5 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
              >
                Back to Middle Word Game →
              </Link>
              <Link
                href="/privacy"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                Privacy Policy
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                About
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
