import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact – MiddleWordGame.win",
  description:
    "Contact MiddleWordGame.win for bug reports, dictionary suggestions, feedback, or privacy inquiries.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-[780px] px-4 pt-8 sm:px-6 sm:pt-12">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#172D24] sm:text-4xl">
        Contact Us
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#4A6359]">
        Have a question, spotted a missing everyday English word, or want to report a bug? Send us
        an email and we will review it carefully.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
            General Support &amp; Feedback
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
            Bug reports, word list feedback, gameplay suggestions, and general inquiries.
          </p>
          <a
            href="mailto:hello@middlewordgame.win"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
          >
            hello@middlewordgame.win
          </a>
        </div>

        <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-6">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#172D24]">
            Privacy &amp; Legal Inquiries
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
            Questions about our Privacy Policy, data practices, or copyright attribution.
          </p>
          <a
            href="mailto:privacy@middlewordgame.win"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-[#172D24] bg-white px-4 text-sm font-bold text-[#172D24] transition hover:bg-[#E5EDE8]"
          >
            privacy@middlewordgame.win
          </a>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-[#E5EDE8] bg-white p-5 text-sm text-[#4A6359]">
        <strong className="text-[#172D24]">Tip when reporting a bug:</strong> Please include your
        device/browser (e.g., iPhone Safari or Chrome Desktop), the game mode (Daily or Unlimited),
        and the UTC date if it involves a Daily Challenge.
      </div>

      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-semibold text-[#267653] underline underline-offset-4"
        >
          ← Back to Middle Word Game
        </Link>
      </div>
    </article>
  );
}
