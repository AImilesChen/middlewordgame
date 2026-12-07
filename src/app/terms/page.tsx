import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service – MiddleWordGame.win",
  description:
    "Terms of Service for MiddleWordGame.win, including acceptable use, intellectual property, trademark non-affiliation notice, and service disclaimers.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-[820px] px-4 pt-8 sm:px-6 sm:pt-12">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#172D24] sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-sm text-[#4A6359]">Last updated: December 6, 2026</p>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-[#4A6359] sm:text-base">
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            1. Service Description
          </h2>
          <p className="mt-2">
            MiddleWordGame.win provides a free, browser-based English alphabetical word guessing
            game with Daily and Unlimited modes. By accessing or using MiddleWordGame.win, you agree
            to these Terms of Service.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            2. Acceptable Use
          </h2>
          <p className="mt-2">You agree not to:</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Disrupt, overload, or attempt unauthorized access to the site or its infrastructure.</li>
            <li>Use automated scraping or denial-of-service scripts against MiddleWordGame.win.</li>
            <li>Misrepresent yourself as affiliated with MiddleWordGame.win or copy site branding.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            3. Intellectual Property &amp; Open-Source Data
          </h2>
          <p className="mt-2">
            Original site code, visual design, puzzle schedules, and written guides are owned by
            MiddleWordGame.win. Our underlying English word list is compiled from the open-source
            SCOWL word list project under its permissive license terms. You are welcome to share
            screenshots, videos, and spoiler-free score cards of your gameplay on social media.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            4. Independent Site &amp; Trademark Notice
          </h2>
          <p className="mt-2">
            MiddleWordGame.win is an independent game website. PZL and any other third-party product
            names, logos, or brands mentioned descriptively are trademarks or registered trademarks
            of their respective owners. Use of these names does not imply affiliation or endorsement.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            5. Disclaimer of Warranties &amp; Limitation of Liability
          </h2>
          <p className="mt-2">
            THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT
            WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. Because gameplay progress is stored locally
            in your browser, we cannot guarantee uninterrupted availability or recovery of locally
            saved streaks if your browser storage is cleared. To the fullest extent permitted by
            law, MiddleWordGame.win shall not be liable for any indirect, incidental, or
            consequential damages arising from use of the site.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            6. Changes &amp; Contact
          </h2>
          <p className="mt-2">
            We may update the game, dictionary versions, or these Terms from time to time. Continued
            use of the site after updates constitutes acceptance of the revised Terms. Questions may
            be directed to{" "}
            <a href="mailto:hello@middlewordgame.win" className="font-semibold text-[#267653] underline">
              hello@middlewordgame.win
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
