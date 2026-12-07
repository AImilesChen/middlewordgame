"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogoMark, IconChart, IconClose, IconMenu } from "@/components/game/Icons";
import { useStats } from "@/components/game/StatsContext";

const NAV_ITEMS = [
  { href: "/", label: "Daily" },
  { href: "/unlimited", label: "Unlimited" },
  { href: "/how-to-play", label: "How to Play" },
  { href: "/strategy", label: "Strategy" },
];

export function Header() {
  const pathname = usePathname();
  const { openStatsModal } = useStats();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleOpenStats = () => {
    setMobileOpen(false);
    openStatsModal(pathname === "/unlimited" ? "unlimited" : "daily");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EDE8] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-lg pr-2 text-[#172D24] transition hover:opacity-90"
        >
          <BrandLogoMark className="h-8 w-8 shrink-0" />
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
            Middle Word
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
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
          <button
            type="button"
            onClick={handleOpenStats}
            className="ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3.5 text-sm font-semibold text-[#172D24] transition hover:border-[#267653] hover:text-[#267653]"
          >
            <IconChart className="h-4 w-4" />
            <span>Stats</span>
          </button>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1.5 md:hidden">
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
          className="border-t border-[#E5EDE8] bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-12 items-center rounded-xl px-4 text-base font-semibold ${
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
