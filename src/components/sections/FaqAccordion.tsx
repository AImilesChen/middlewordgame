"use client";

import { useState } from "react";
import { IconChevronDown } from "@/components/game/Icons";

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="rounded-xl border border-[#D5E1DA] bg-white transition"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex min-h-12 w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-base font-semibold text-[#172D24]"
            >
              <span>{item.question}</span>
              <IconChevronDown
                className={`h-5 w-5 shrink-0 text-[#4A6359] transition-transform ${
                  isOpen ? "rotate-180 text-[#267653]" : ""
                }`}
              />
            </button>
            {isOpen ? (
              <div className="border-t border-[#E5EDE8] px-5 py-3.5 text-sm leading-relaxed text-[#4A6359]">
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
