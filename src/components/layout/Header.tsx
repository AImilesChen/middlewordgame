"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BrandLogoMark,
  IconChart,
  IconClose,
  IconMenu,
  IconMoon,
  IconSun,
} from "@/components/game/Icons";
import { useStats } from "@/components/game/StatsContext";

const NAV_ITEMS = [
  { href: "/", label: "Daily" },
  { href: "/unlimited", label: "Unlimited" },
  { href: "/archive", label: "Archive" },
  { href: "/timed", label: "Timed" },
  { href: "/solver", label: "Solver" },
  { href: "/how-to-play", label: "How to Play" },
];

export function Header() {
  const pathname = usePathname();
  const { settings, openStatsModal, toggleTheme } = useStats();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Creator mode uses a clean distraction-free 9:16 recording layout
  if (pathname === "/creator") {
    return null;
  }

  const handleOpenStats = () => {
    setMobileOpen(false);
    if (pathname === "/unlimited" || pathname === "/easy" || pathname === "/hard") {
      openStatsModal("unlimited");
    } else if (pathname === "/archive") {
      openStatsModal("archive");
    } else if (pathname === "/timed") {
      openStatsModal("timed");
    } else {
      openStatsModal("daily");
    }
  };

  const isDark = settings.theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EDE8] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-lg pr-2 text-[#172D24] transition hover:opacity-90"
        >
          <BrandLogoMark className="h-8 w-8 shrink-0" />
          <span className="whitespace-nowrap font-[family-name:var(--font-display)] text-base font-bold tracking-tight sm:text-lg">
            Middle Word
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#F3F6F4] text-[#267653]"
                    : "text-[#4A6359] hover:bg-[#F3F6F4] hover:text-[#172D24]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-1 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
          >
            {isDark ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleOpenStats}
            className="ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-sm font-semibold text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
          >
            <IconChart className="h-4 w-4" />
            <span>Stats</span>
          </button>
        </nav>

        {/* Mobile / Tablet Actions */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D5E1DA] text-[#172D24]"
          >
            {isDark ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={handleOpenStats}
            aria-label="Open statistics"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D5E1DA] text-[#172D24]"
          >
            <IconChart className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D5E1DA] text-[#172D24]"
          >
            {mobileOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5EDE8] bg-white px-4 py-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {[
              ...NAV_ITEMS,
              { href: "/hints", label: "Daily Hints" },
              { href: "/answers", label: "Daily Answers" },
              { href: "/challenge", label: "Challenge" },
              { href: "/creator", label: "Creator Mode" },
              { href: "/easy", label: "Easy Mode" },
              { href: "/hard", label: "Hard Mode" },
            ].map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold ${
                    active
                      ? "bg-[#F3F6F4] text-[#267653]"
                      : "text-[#172D24] hover:bg-[#F3F6F4]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
