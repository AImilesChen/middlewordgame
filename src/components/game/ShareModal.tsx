"use client";

import { useEffect, useState } from "react";
import type { GameState, Puzzle } from "@/lib/types";
import { isGameFinished } from "@/lib/game-engine";
import {
  buildShareText,
  copyToClipboard,
  downloadShareCardPng,
} from "@/lib/share";
import { trackEvent } from "@/lib/analytics";
import {
  IconCheck,
  IconClose,
  IconCopy,
  IconDownload,
  IconLink,
  IconShare,
} from "./Icons";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  gameState: GameState;
  puzzle: Puzzle;
}

export function ShareModal({ open, onClose, gameState, puzzle }: ShareModalProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedCard, setSavedCard] = useState(false);
  const [nativeSupported, setNativeSupported] = useState(false);

  useEffect(() => {
    setNativeSupported(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const finished = isGameFinished(gameState);
  const shareUrl =
    puzzle.mode === "unlimited"
      ? "https://middlewordgame.win/unlimited"
      : puzzle.mode === "archive" && puzzle.date
        ? `https://middlewordgame.win/archive?date=${puzzle.date}`
        : "https://middlewordgame.win";

  const shareTitle =
    puzzle.mode === "daily"
      ? `Middle Word Game Daily #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`
      : "Middle Word Game – Free Alphabetical Word Puzzle";

  const shareText = finished
    ? buildShareText(gameState, puzzle, shareUrl)
    : [
        shareTitle,
        `Can you find the hidden English word in ${puzzle.maxGuesses} guesses?`,
        shareUrl,
      ].join("\n");

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedTitle = encodeURIComponent(shareTitle);

  const socialChannels = [
    {
      name: "X (Twitter)",
      badge: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedText}`,
      bg: "bg-[#111111] text-white hover:opacity-90",
    },
    {
      name: "Facebook",
      badge: "f",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      bg: "bg-[#1877F2] text-white hover:opacity-90",
    },
    {
      name: "Reddit",
      badge: "r/",
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      bg: "bg-[#FF4500] text-white hover:opacity-90",
    },
    {
      name: "WhatsApp",
      badge: "WA",
      href: `https://wa.me/?text=${encodedText}`,
      bg: "bg-[#25D366] text-[#111111] hover:opacity-90",
    },
    {
      name: "Telegram",
      badge: "TG",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      bg: "bg-[#229ED9] text-white hover:opacity-90",
    },
    {
      name: "Email",
      badge: "@",
      href: `mailto:?subject=${encodedTitle}&body=${encodedText}`,
      bg: "bg-[#4A6359] text-white hover:opacity-90",
    },
  ];

  const handleCopyText = async () => {
    const ok = await copyToClipboard(shareText);
    if (ok) {
      setCopiedText(true);
      trackEvent("share_success", { mode: puzzle.mode, method: "copy_text" });
      window.setTimeout(() => setCopiedText(false), 2200);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      trackEvent("share_success", { mode: puzzle.mode, method: "copy_link" });
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleDownloadCard = () => {
    const ok = downloadShareCardPng(gameState, puzzle);
    if (ok) {
      setSavedCard(true);
      trackEvent("share_success", { mode: puzzle.mode, method: "png_card" });
      window.setTimeout(() => setSavedCard(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return;
    try {
      await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
      trackEvent("share_success", { mode: puzzle.mode, method: "webshare" });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172D24]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5EDE8] pb-3.5">
          <div>
            <h2
              id="share-modal-title"
              className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]"
            >
              Share Middle Word Game
            </h2>
            <p className="mt-0.5 text-xs text-[#4A6359]">
              {finished
                ? "Spoiler-free score grid — safe to post anywhere"
                : "Invite friends to play today's board"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#4A6359] transition hover:bg-[#F3F6F4] hover:text-[#172D24]"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {/* Share Text Preview */}
        <div className="mt-4 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] p-3.5">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#172D24]">
            {shareText}
          </pre>
        </div>

        {/* Direct Social & Forum Buttons */}
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4A6359]">
            Share to Social &amp; Forums
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {socialChannels.map((ch) => (
              <a
                key={ch.name}
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("share_click", { mode: puzzle.mode, channel: ch.name })
                }
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition ${ch.bg}`}
              >
                <span className="font-mono text-xs font-extrabold">{ch.badge}</span>
                <span>{ch.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Copy & Visual Card for Instagram / YouTube / TikTok / Discord */}
        <div className="mt-5 border-t border-[#E5EDE8] pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4A6359]">
            For Instagram, YouTube, TikTok &amp; Discord
          </p>
          <div className="mt-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#267653] px-3 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
              >
                {copiedText ? <IconCheck className="h-4 w-4" /> : <IconCopy className="h-4 w-4" />}
                <span>{copiedText ? "Text Copied!" : "Copy Share Text"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                {copiedLink ? (
                  <IconCheck className="h-4 w-4 text-[#267653]" />
                ) : (
                  <IconLink className="h-4 w-4" />
                )}
                <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
              </button>
            </div>

            {finished ? (
              <button
                type="button"
                onClick={handleDownloadCard}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E5A447] bg-[#FEF5E7] px-4 text-xs font-bold text-[#7A4B08] transition hover:bg-[#FDEBC8]"
              >
                {savedCard ? <IconCheck className="h-4 w-4" /> : <IconDownload className="h-4 w-4" />}
                <span>
                  {savedCard
                    ? "Score Card PNG Saved!"
                    : "Download Score Card PNG (for Instagram / YouTube)"}
                </span>
              </button>
            ) : null}

            {nativeSupported ? (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-4 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                <IconShare className="h-4 w-4" />
                <span>More Apps (System Share)</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
