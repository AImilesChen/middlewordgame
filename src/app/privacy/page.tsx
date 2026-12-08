import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy – MiddleWordGame.win",
  description:
    "Read the Privacy Policy for MiddleWordGame.win. Learn what data stays in your browser, how Cloudflare delivers the site, and your GDPR and CCPA rights.",
  alternates: {
    canonical: "/privacy",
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
      name: "Privacy Policy",
      item: "https://middlewordgame.win/privacy",
    },
  ],
};

export default function PrivacyPolicyPage() {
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
                Legal &amp; Transparency —
              </p>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-[36px] font-bold leading-[1.05] tracking-tight text-[#172D24] sm:text-[50px]">
                Privacy Policy<span className="text-[#267653]">.</span>
              </h1>
              <p className="mt-3 font-mono text-xs font-semibold text-[#4A6359]">
                Last updated: December 7, 2026
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#4A6359] sm:text-[18px]">
                MiddleWordGame.win (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the site&rdquo;)
                is a free, browser-based English word guessing game. You do not need to create an
                account, provide an email address, or submit payment details to play—core game logic
                runs locally inside your browser.
              </p>
            </div>

            <div className="hidden h-22 w-22 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#D5E1DA] bg-[#F3F6F4] text-center sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#4A6359]">
                Local
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none text-[#267653]">
                FIRST
              </span>
              <span className="mt-0.5 text-[9px] font-semibold leading-tight text-[#4A6359]">
                privacy
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / DATA COLLECTED & STORED */}
      <section
        aria-labelledby="sec-privacy-data"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              01 / Data &amp; Scope —
            </p>
          </div>

          <div className="max-w-[740px] space-y-6 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-privacy-data"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                1. Overview &amp; 2. What Data We Collect and Store
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-5">
                <li>
                  <strong className="text-[#172D24]">Local Browser Storage (LocalStorage):</strong>{" "}
                  Your in-progress puzzles, Daily Challenge completion state, streaks, statistics,
                  and accessibility preferences (such as reduced motion and confetti toggle) are
                  stored locally on your device under <code>mw:v1:*</code> keys. Your typed word
                  guesses are not uploaded to our servers.
                </li>
                <li>
                  <strong className="text-[#172D24]">Infrastructure &amp; Security Logs:</strong>{" "}
                  When you visit the site, our hosting provider (Cloudflare) automatically processes
                  standard technical connection data—such as IP address, user-agent, requested URL,
                  and response status—to deliver web pages, prevent abuse, and maintain security.
                </li>
                <li>
                  <strong className="text-[#172D24]">
                    Optional Community Likes &amp; Comments:
                  </strong>{" "}
                  If you click Like or submit an optional nickname and spoiler-free comment on the
                  homepage, that public comment and aggregated like counter are stored in Cloudflare
                  Workers KV. Please do not include personal information in comments.
                </li>
                <li>
                  <strong className="text-[#172D24]">Emails You Send Us:</strong> If you email{" "}
                  <code>hello@middlewordgame.win</code>, we receive your email address and message
                  content solely to respond to your inquiry.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / PURPOSE & THIRD-PARTY SERVICES */}
      <section
        aria-labelledby="sec-privacy-services"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              02 / Processing —
            </p>
          </div>

          <div className="max-w-[740px] space-y-8 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-privacy-services"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                3. Why We Process Data
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>
                  To let you resume unfinished puzzles and track local streaks without signing up.
                </li>
                <li>
                  To serve static game files quickly and defend the site against DDoS or automated
                  abuse.
                </li>
                <li>To reply to support, word-list, or privacy requests sent by email.</li>
              </ul>
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[28px]">
                4. Cookies &amp; Third-Party Services
              </h2>
              <p className="mt-2">We rely on the following infrastructure and analytics providers:</p>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  <strong className="text-[#172D24]">
                    Cloudflare (Hosting, CDN, DNS, Security, and Email Routing):
                  </strong>{" "}
                  Delivers site assets, manages HTTPS/DNS, protects against malicious traffic, and
                  forwards incoming support emails. Cloudflare may set strictly necessary technical
                  security cookies where required to mitigate bot traffic.
                </li>
                <li>
                  <strong className="text-[#172D24]">Ahrefs Web Analytics:</strong> Collects
                  aggregated, privacy-friendly traffic and referral metrics without storing personal
                  user profiles.
                </li>
                <li>
                  <strong className="text-[#172D24]">
                    Google Tag Manager &amp; Google Analytics (GA4):
                  </strong>{" "}
                  Measures aggregated page views, game completion rates, and feature usage. We never
                  send your typed word guesses or personally identifiable information in analytics
                  events.
                </li>
                <li>
                  <strong className="text-[#172D24]">Microsoft Clarity:</strong> Provides aggregated
                  usability insights (such as click heatmaps and anonymized interaction patterns) to
                  improve mobile and desktop playability.
                </li>
              </ul>
              <p className="mt-4">
                MiddleWordGame.win does not run third-party advertising networks or sell personal
                data. You can block or clear analytics cookies at any time through your browser
                settings or privacy extensions, and the game will continue to work normally.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / RETENTION & RIGHTS */}
      <section
        aria-labelledby="sec-privacy-rights"
        className="border-t border-[#D5E1DA] bg-[#F3F6F4] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              03 / Retention &amp; Rights —
            </p>
          </div>

          <div className="max-w-[740px] space-y-8 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-privacy-rights"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                5. Storage Location &amp; Retention Periods
              </h2>
              <ul className="mt-3 list-disc space-y-2.5 pl-5">
                <li>
                  <strong className="text-[#172D24]">LocalStorage game data:</strong> Remains only
                  in your browser until you clear your browser storage or click &ldquo;Clear Local
                  Data&rdquo; inside the Stats modal.
                </li>
                <li>
                  <strong className="text-[#172D24]">
                    Cloudflare technical access/security logs:
                  </strong>{" "}
                  Retained for up to 30 to 90 days in accordance with Cloudflare&apos;s standard log
                  retention policies.
                </li>
                <li>
                  <strong className="text-[#172D24]">Support emails:</strong> Retained for up to 12
                  months to track bug fixes and correspondence, or deleted sooner upon request.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[28px]">
                6. Your Privacy Rights (GDPR &amp; CCPA)
              </h2>
              <p className="mt-2">
                If you are located in the European Economic Area (EEA) or the United Kingdom, you
                have the right to request access to, correction of, deletion of, restriction of, or
                portability of any personal data we hold about you, as well as the right to object
                to processing.
              </p>
              <p className="mt-3">
                <strong className="text-[#172D24]">California Residents (CCPA/CPRA):</strong> We do
                not sell or share your personal information for cross-context behavioral
                advertising.
              </p>
              <p className="mt-3">
                To delete local game data immediately, open <strong>Stats → Clear Local Data</strong>{" "}
                in the top navigation bar. To submit any other privacy request, email{" "}
                <a
                  href="mailto:hello@middlewordgame.win"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  hello@middlewordgame.win
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / CHILDREN & CONTACT */}
      <section
        aria-labelledby="sec-privacy-contact"
        className="border-t border-[#D5E1DA] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              04 / Contact —
            </p>
          </div>

          <div className="max-w-[740px] space-y-6 text-sm leading-relaxed text-[#4A6359] sm:text-base">
            <div>
              <h2
                id="sec-privacy-contact"
                className="font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-tight text-[#172D24] sm:text-[32px]"
              >
                7. Children&apos;s Privacy &amp; 8. Contact
              </h2>
              <p className="mt-3">
                MiddleWordGame.win is intended for users aged 13 and older. We do not knowingly
                collect personal information from children under 13. If you believe a child has
                emailed us personal information, please contact us so we can promptly delete it.
              </p>
              <p className="mt-3">
                For privacy-related questions, contact{" "}
                <a
                  href="mailto:hello@middlewordgame.win"
                  className="font-semibold text-[#267653] underline underline-offset-4"
                >
                  hello@middlewordgame.win
                </a>
                . This Privacy Policy is provided for transparency regarding site operations and
                does not constitute legal advice.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM LEGAL NAV BAND (#F3F6F4 alternating into white Footer) */}
      <section className="-mb-16 border-t border-[#D5E1DA] bg-[#F3F6F4] py-12">
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[210px_1fr] lg:gap-12">
          <div className="pt-1">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#267653]">
              Related —
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#267653] px-5 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
            >
              Back to Middle Word Game →
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:border-[#267653]"
            >
              Terms of Service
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
      </section>
    </>
  );
}
