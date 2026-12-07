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

export default function AboutPage() {
  return (
    <>
      <article className="mx-auto max-w-[820px] px-4 pt-8 sm:px-6 sm:pt-12">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#172D24] sm:text-4xl">
          About MiddleWordGame.win
        </h1>

        <div className="mt-6 space-y-5 text-base leading-relaxed text-[#4A6359]">
          <p>
            <strong className="text-[#172D24]">MiddleWordGame.win</strong> is a free, browser-based
            English word puzzle site built for players who love fast alphabetical logic games. Our
            goal is simple: open the page and start playing immediately—no account creation, no app
            downloads, and no clutter.
          </p>

          <section className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Independent Site Disclosure
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6359]">
              MiddleWordGame.win is an independent game website. All daily schedules, puzzle
              selection algorithms, interface designs, and guides on this site are original to
              MiddleWordGame.win. We are{" "}
              <strong className="text-[#172D24]">
                not affiliated with, endorsed by, or connected to PZL
              </strong>{" "}
              or any third-party Middle Word website. Our daily puzzles are unique to this site and
              will not match answers from third-party versions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Dictionary &amp; Word List Attribution
            </h2>
            <p>
              Our versioned v1 English dictionary (~79,576 valid guess words and curated everyday
              answer pools) is compiled from the open-source{" "}
              <strong className="text-[#172D24]">SCOWL (Spell Checker Oriented Word Lists)</strong>{" "}
              project (Copyright 2000–2016 Kevin Atkinson and contributors, via{" "}
              <code>wordlist-english</code>) with offensive-word filtering applied at build time.
              Words are strictly normalized to lowercase A–Z letters and frozen per dictionary
              version so every player sees the exact same word ordering and distance.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]">
              Have Feedback or Found a Word Issue?
            </h2>
            <p>
              We actively improve our word pools and mobile play experience. Reach out anytime on
              our{" "}
              <Link href="/contact" className="font-semibold text-[#267653] underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>

      <ExploreMoreSection currentPath="/about" />
    </>
  );
}
