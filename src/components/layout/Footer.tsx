import Link from "next/link";
import { BrandLogoMark } from "@/components/game/Icons";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#E5EDE8] bg-[#F3F6F4]">
      <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#172D24]">
              <BrandLogoMark className="h-7 w-7" />
              <span className="font-[family-name:var(--font-display)] text-base font-bold">
                MiddleWordGame.win
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6359]">
              Find the hidden English word between two alphabetical boundaries. Free to play daily
              or unlimited with no downloads and no sign-up.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#172D24]">
              Play &amp; Guides
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-[#4A6359] hover:text-[#267653]">
                  Daily Middle Word
                </Link>
              </li>
              <li>
                <Link href="/unlimited" className="text-[#4A6359] hover:text-[#267653]">
                  Middle Word Unlimited
                </Link>
              </li>
              <li>
                <Link href="/how-to-play" className="text-[#4A6359] hover:text-[#267653]">
                  How to Play
                </Link>
              </li>
              <li>
                <Link href="/strategy" className="text-[#4A6359] hover:text-[#267653]">
                  Winning Strategy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#172D24]">
              About &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-[#4A6359] hover:text-[#267653]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#4A6359] hover:text-[#267653]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[#4A6359] hover:text-[#267653]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-[#4A6359] hover:text-[#267653]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[#D5E1DA] pt-6 text-xs leading-relaxed text-[#4A6359]">
          <p>
            © {new Date().getUTCFullYear()} MiddleWordGame.win. All rights reserved. MiddleWordGame.win
            is an independent word puzzle website with original daily puzzles and is not affiliated
            with, endorsed by, or connected to PZL or any third-party game site. Third-party names
            and trademarks belong to their respective owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
