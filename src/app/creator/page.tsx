import type { Metadata } from "next";
import { CreatorModeClient } from "@/components/game/CreatorModeClient";

export const metadata: Metadata = {
  title: "Creator Mode (9:16) – Middle Word Game Vertical Recording Studio",
  description:
    "Distraction-free 9:16 vertical Creator Mode for recording Middle Word Game clips for TikTok, YouTube Shorts, and Reels with oversized text and spoiler-safe end cards.",
  alternates: { canonical: "/creator" },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Middle Word Game", item: "https://middlewordgame.win/" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Creator Mode",
      item: "https://middlewordgame.win/creator",
    },
  ],
};

export default function CreatorModePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <h1 className="sr-only">Middle Word Game Creator Mode (9:16)</h1>
      <CreatorModeClient />
    </>
  );
}
