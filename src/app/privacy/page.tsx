import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy – MiddleWordGame.win",
  description:
    "Read the Privacy Policy for MiddleWordGame.win. Learn what data stays in your browser, how Cloudflare delivers the site, and your GDPR and CCPA rights.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-[820px] px-4 pt-8 sm:px-6 sm:pt-12">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#172D24] sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-[#4A6359]">Last updated: December 7, 2026</p>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-[#4A6359] sm:text-base">
        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            1. Overview
          </h2>
          <p className="mt-2">
            MiddleWordGame.win (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the site&rdquo;) is a
            free, browser-based English word guessing game. You do not need to create an account,
            provide an email address, or submit payment details to play. All core game logic runs
            locally inside your browser.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            2. What Data We Collect and Store
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[#172D24]">Local Browser Storage (LocalStorage):</strong> Your
              in-progress puzzles, Daily Challenge completion state, streaks, statistics, and
              accessibility preferences (such as reduced motion and confetti toggle) are stored
              locally on your device under <code>mw:v1:*</code> keys. Your typed word guesses are
              not uploaded to our servers.
            </li>
            <li>
              <strong className="text-[#172D24]">Infrastructure &amp; Security Logs:</strong> When
              you visit the site, our hosting provider (Cloudflare) automatically processes standard
              technical connection data—such as IP address, user-agent, requested URL, and response
              status—to deliver web pages, prevent abuse, and maintain security.
            </li>
            <li>
              <strong className="text-[#172D24]">Optional Community Likes &amp; Comments:</strong> If
              you click Like or submit an optional nickname and spoiler-free comment on the
              homepage, that public comment and aggregated like counter are stored in Cloudflare
              Workers KV. Please do not include personal information in comments.
            </li>
            <li>
              <strong className="text-[#172D24]">Emails You Send Us:</strong> If you email{" "}
              <code>hello@middlewordgame.win</code>, we
              receive your email address and message content solely to respond to your inquiry.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            3. Why We Process Data
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>To let you resume unfinished puzzles and track local streaks without signing up.</li>
            <li>To serve static game files quickly and defend the site against DDoS or automated abuse.</li>
            <li>To reply to support, word-list, or privacy requests sent by email.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            4. Cookies &amp; Third-Party Services
          </h2>
          <p className="mt-2">We rely on the following infrastructure and analytics providers:</p>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[#172D24]">Cloudflare (Hosting, CDN, DNS, Security, and Email Routing):</strong>{" "}
              Delivers site assets, manages HTTPS/DNS, protects against malicious traffic, and
              forwards incoming support emails. Cloudflare may set strictly necessary technical
              security cookies where required to mitigate bot traffic.
            </li>
            <li>
              <strong className="text-[#172D24]">Ahrefs Web Analytics:</strong> Collects aggregated,
              privacy-friendly traffic and referral metrics without storing personal user profiles.
            </li>
            <li>
              <strong className="text-[#172D24]">Google Tag Manager &amp; Google Analytics (GA4):</strong>{" "}
              Measures aggregated page views, game completion rates, and feature usage. We never
              send your typed word guesses or personally identifiable information in analytics events.
            </li>
            <li>
              <strong className="text-[#172D24]">Microsoft Clarity:</strong> Provides aggregated
              usability insights (such as click heatmaps and anonymized interaction patterns) to
              improve mobile and desktop playability.
            </li>
          </ul>
          <p className="mt-3">
            MiddleWordGame.win does not run third-party advertising networks or sell personal data.
            You can block or clear analytics cookies at any time through your browser settings or
            privacy extensions, and the game will continue to work normally.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            5. Storage Location &amp; Retention Periods
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[#172D24]">LocalStorage game data:</strong> Remains only in
              your browser until you clear your browser storage or click &ldquo;Clear Local
              Data&rdquo; inside the Stats modal.
            </li>
            <li>
              <strong className="text-[#172D24]">Cloudflare technical access/security logs:</strong>{" "}
              Retained for up to 30 to 90 days in accordance with Cloudflare&apos;s standard log
              retention policies.
            </li>
            <li>
              <strong className="text-[#172D24]">Support emails:</strong> Retained for up to 12
              months to track bug fixes and correspondence, or deleted sooner upon request.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            6. Your Privacy Rights (GDPR &amp; CCPA)
          </h2>
          <p className="mt-2">
            If you are located in the European Economic Area (EEA) or the United Kingdom, you have
            the right to request access to, correction of, deletion of, restriction of, or
            portability of any personal data we hold about you, as well as the right to object to
            processing.
          </p>
          <p className="mt-2">
            <strong className="text-[#172D24]">California Residents (CCPA/CPRA):</strong> We do not
            sell or share your personal information for cross-context behavioral advertising.
          </p>
          <p className="mt-2">
            To delete local game data immediately, open <strong>Stats → Clear Local Data</strong> in
            the top navigation bar. To submit any other privacy request, email{" "}
            <a href="mailto:hello@middlewordgame.win" className="font-semibold text-[#267653] underline">
              hello@middlewordgame.win
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            7. Children&apos;s Privacy
          </h2>
          <p className="mt-2">
            MiddleWordGame.win is intended for users aged 13 and older. We do not knowingly collect
            personal information from children under 13. If you believe a child has emailed us
            personal information, please contact us so we can promptly delete it.
          </p>
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
            8. Contact
          </h2>
          <p className="mt-2">
            For privacy-related questions, contact{" "}
            <a href="mailto:hello@middlewordgame.win" className="font-semibold text-[#267653] underline">
              hello@middlewordgame.win
            </a>
            . This Privacy Policy is provided for transparency regarding site operations and does
            not constitute legal advice.
          </p>
        </section>
      </div>
    </article>
  );
}
