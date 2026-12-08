"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BrandLogoMark,
  IconChart,
  IconChevronDown,
  IconClose,
  IconMenu,
  IconMoon,
  IconSun,
} from "@/components/game/Icons";
import { useStats } from "@/components/game/StatsContext";

const PRIMARY_NAV = [
  { href: "/", label: "Daily" },
  { href: "/unlimited", label: "Unlimited" },
  { href: "/challenge", label: "Challenge" },
  { href: "/solver", label: "Solver" },
];

const MORE_MODES = [
  { href: "/easy", label: "Easy Mode", desc: "30–80 words · 12 guesses · 3 hints" },
  { href: "/hard", label: "Hard Mode", desc: "500–1,500 words · 0 hints" },
  { href: "/timed", label: "Time Attack", desc: "60s / 120s / 180s countdown" },
  { href: "/archive", label: "Daily Archive", desc: "Replay past UTC puzzles" },
  { href: "/creator", label: "Creator Mode (9:16)", desc: "Vertical video recording layout" },
];

const TOOLS_AND_GUIDES = [
  { href: "/hints", label: "Daily Hints", desc: "Progressive spoiler-safe clues" },
  { href: "/answers", label: "Daily Answers", desc: "Spoiler-protected solutions" },
  { href: "/how-to-play", label: "How to Play", desc: "Rules & alphabetical examples" },
  { href: "/strategy", label: "Winning Strategy", desc: "Binary-search 5-guess guide" },
];

const DROPDOWN_PATHS = new Set([
  ...MORE_MODES.map((m) => m.href),
  ...TOOLS_AND_GUIDES.map((g) => g.href),
]);

export function Header() {
  const pathname = usePathname();
  const { settings, openStatsModal, toggleTheme } = useStats();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  // Close menus automatically on navigation
  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  // Creator mode uses a clean distraction-free 9:16 recording layout
  if (pathname === "/creator") {
    return null;
  }

  const handleOpenStats = () => {
    setMobileOpen(false);
    setMoreOpen(false);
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
  const isMoreActive = DROPDOWN_PATHS.has(pathname);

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

        {/* Desktop Nav: 4 Primary Links + Clean 2-Column More Dropdown */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#F3F6F4] text-[#267653]"
                    : "text-[#4A6359] hover:bg-[#F3F6F4] hover:text-[#172D24]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* More Modes & Guides Dropdown */}
          <div
            ref={moreRef}
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`inline-flex min-h-11 items-center gap-1 rounded-xl px-3.5 text-sm font-semibold transition ${
                isMoreActive || moreOpen
                  ? "bg-[#F3F6F4] text-[#267653]"
                  : "text-[#4A6359] hover:bg-[#F3F6F4] hover:text-[#172D24]"
              }`}
            >
              <span>More</span>
              <IconChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {moreOpen ? (
              <div className="absolute right-0 top-full pt-2">
                <div
                  role="menu"
                  className="grid w-[480px] grid-cols-2 gap-4 rounded-2xl border border-[#D5E1DA] bg-white p-4 shadow-xl"
                >
                  <div>
                    <p className="px-2.5 pb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                      More Modes
                    </p>
                    <div className="space-y-1">
                      {MORE_MODES.map((item) => {
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setMoreOpen(false)}
                            className={`block rounded-xl px-2.5 py-2 transition ${
                              active
                                ? "bg-[#E8F5EE] text-[#267653]"
                                : "hover:bg-[#F3F6F4]"
                            }`}
                          >
                            <div className="text-sm font-bold text-[#172D24]">{item.label}</div>
                            <div className="text-xs text-[#4A6359]">{item.desc}</div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-l border-[#E5EDE8] pl-4">
                    <p className="px-2.5 pb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#267653]">
                      Tools &amp; Guides
                    </p>
                    <div className="space-y-1">
                      {TOOLS_AND_GUIDES.map((item) => {
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setMoreOpen(false)}
                            className={`block rounded-xl px-2.5 py-2 transition ${
                              active
                                ? "bg-[#E8F5EE] text-[#267653]"
                                : "hover:bg-[#F3F6F4]"
                            }`}
                          >
                            <div className="text-sm font-bold text-[#172D24]">{item.label}</div>
                            <div className="text-xs text-[#4A6359]">{item.desc}</div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-1.5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D5E1DA] bg-white text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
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

      {/* Mobile Drawer: Grouped into Play Modes & Tools/Guides */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="max-h-[80vh] overflow-y-auto border-t border-[#E5EDE8] bg-white px-4 py-4 lg:hidden"
        >
          <p className="px-2 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#267653]">
            Play Modes
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { href: "/", label: "Daily" },
              { href: "/unlimited", label: "Unlimited" },
              { href: "/challenge", label: "Friend Challenge" },
              { href: "/timed", label: "Time Attack" },
              { href: "/easy", label: "Easy Mode" },
              { href: "/hard", label: "Hard Mode" },
              { href: "/archive", label: "Daily Archive" },
              { href: "/creator", label: "Creator (9:16)" },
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

          <p className="mt-4 px-2 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#267653]">
            Tools &amp; Guides
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { href: "/solver", label: "Word Solver" },
              { href: "/hints", label: "Daily Hints" },
              { href: "/answers", label: "Daily Answers" },
              { href: "/how-to-play", label: "How to Play" },
              { href: "/strategy", label: "Winning Strategy" },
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
