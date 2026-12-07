import type { Metadata } from "next";
import { CreatorModeClient } from "@/components/game/CreatorModeClient";

export const metadata: Metadata = {
  title: "Creator Mode (9:16) – Middle Word Game",
  description:
    "Distraction-free 9:16 vertical layout for recording Middle Word Game clips for TikTok, YouTube Shorts, and Reels with oversized text and spoiler-safe end cards.",
  alternates: { canonical: "/creator" },
};

export default function CreatorModePage() {
  return <CreatorModeClient />;
}
