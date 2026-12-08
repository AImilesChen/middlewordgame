"use client";

import { useEffect, useState } from "react";
import type { GameState, Puzzle } from "@/lib/types";
import { isGameFinished } from "@/lib/game-engine";
import {
  buildShareText,
  copyShareCardImageToClipboard,
  copyToClipboard,
  downloadShareCardPng,
  renderShareCardPngDataUrl,
  shareScoreCardImageFile,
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
  customShareUrl?: string;
}

type ShareTab = "card" | "link";

export function ShareModal({ open, onClose, gameState, puzzle, customShareUrl }: ShareModalProps) {
  const finished = isGameFinished(gameState);

  const [activeTab, setActiveTab] = useState<ShareTab>(finished ? "card" : "link");
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [savedCard, setSavedCard] = useState(false);
  const [cardShareFeedback, setCardShareFeedback] = useState<string | null>(null);
  const [nativeSupported, setNativeSupported] = useState(false);
  const [canCopyImage, setCanCopyImage] = useState(false);

  useEffect(() => {
    setNativeSupported(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );
    setCanCopyImage(
      typeof navigator !== "undefined" &&
        typeof ClipboardItem !== "undefined" &&
        typeof navigator.clipboard?.write === "function"
    );
  }, []);

  // Reset active tab and regenerate fresh live preview whenever modal opens
  useEffect(() => {
    if (!open) return;
    setActiveTab(finished ? "card" : "link");
    setCardShareFeedback(null);
    const dataUrl = renderShareCardPngDataUrl(gameState, puzzle);
    setCardPreviewUrl(dataUrl);
  }, [open, finished, gameState, puzzle]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const shareUrl =
    customShareUrl ||
    (puzzle.mode === "unlimited"
      ? "https://middlewordgame.win/unlimited"
      : puzzle.mode === "timed"
        ? "https://middlewordgame.win/timed"
        : puzzle.mode === "archive" && puzzle.date
          ? `https://middlewordgame.win/archive?date=${puzzle.date}`
          : "https://middlewordgame.win");

  const shareTitle =
    puzzle.mode === "daily"
      ? `Middle Word Game Daily #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`
      : puzzle.mode === "challenge"
        ? "Middle Word Friend Challenge – Can You Beat My Score?"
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
      setCardShareFeedback("PNG saved! Upload directly to Instagram, YouTube, or X.");
      trackEvent("share_success", { mode: puzzle.mode, method: "png_card" });
      window.setTimeout(() => setSavedCard(false), 2400);
    }
  };

  const handleCopyCardImage = async () => {
    const ok = await copyShareCardImageToClipboard(gameState, puzzle);
    if (ok) {
      setCopiedImage(true);
      setCardShareFeedback("Card image copied! Press Ctrl+V / Cmd+V to paste in any chat or post.");
      trackEvent("share_success", { mode: puzzle.mode, method: "copy_png_card" });
      window.setTimeout(() => setCopiedImage(false), 2400);
    } else {
      handleDownloadCard();
    }
  };

  const handleShareCardNative = async () => {
    setCardShareFeedback(null);
    const outcome = await shareScoreCardImageFile(gameState, puzzle, shareTitle, shareText);
    if (outcome === "shared") {
      trackEvent("share_success", { mode: puzzle.mode, method: "webshare_file" });
      setCardShareFeedback("Score card shared!");
      return;
    }
    if (outcome === "cancelled") return;
    // Desktop browsers that don't support file sharing: copy image to clipboard or download
    const copied = await copyShareCardImageToClipboard(gameState, puzzle);
    if (copied) {
      setCopiedImage(true);
      setCardShareFeedback("Direct file share isn't supported on this browser—card image copied to clipboard!");
      window.setTimeout(() => setCopiedImage(false), 2800);
    } else {
      handleDownloadCard();
    }
  };

  const handleNativeLinkShare = async () => {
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
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#D5E1DA] bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5EDE8] pb-3.5">
          <div>
            <h2
              id="share-modal-title"
              className="font-[family-name:var(--font-display)] text-xl font-bold text-[#172D24]"
            >
              Share Middle Word Game
            </h2>
            <p className="mt-0.5 text-xs text-[#4A6359]">
              Choose to share your spoiler-free score card or a direct link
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

        {/* Mode Switcher: Share Card (Image) vs Share Link & Text */}
        <div
          className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] p-1"
          role="tablist"
          aria-label="Choose share format"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "card"}
            onClick={() => setActiveTab("card")}
            className={`min-h-10 rounded-lg px-3 text-xs font-bold transition ${
              activeTab === "card"
                ? "bg-white text-[#172D24] shadow-xs"
                : "text-[#4A6359] hover:text-[#172D24]"
            }`}
          >
            {finished ? "Score Card (Image)" : "Puzzle Card (Image)"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "link"}
            onClick={() => setActiveTab("link")}
            className={`min-h-10 rounded-lg px-3 text-xs font-bold transition ${
              activeTab === "link"
                ? "bg-white text-[#172D24] shadow-xs"
                : "text-[#4A6359] hover:text-[#172D24]"
            }`}
          >
            Link &amp; Text
          </button>
        </div>

        {activeTab === "card" ? (
          <div className="mt-4 space-y-3.5" role="tabpanel">
            {/* Live Score / Invite Card PNG Preview */}
            <div className="rounded-2xl border border-[#D5E1DA] bg-[#F3F6F4] p-3 text-center">
              {cardPreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cardPreviewUrl}
                  alt={finished ? "Spoiler-free Middle Word Game score card" : "Middle Word Game invite card"}
                  className="mx-auto aspect-square w-full max-w-[270px] rounded-xl shadow-sm"
                />
              ) : (
                <div className="flex aspect-square w-full max-w-[270px] mx-auto items-center justify-center rounded-xl bg-white text-xs text-[#4A6359]">
                  Generating card preview…
                </div>
              )}
            </div>

            {cardShareFeedback ? (
              <p className="rounded-xl bg-[#E8F5EE] px-3.5 py-2 text-center text-xs font-semibold text-[#267653]">
                {cardShareFeedback}
              </p>
            ) : null}

            {/* Primary Card Share Actions */}
            <div className="space-y-2">
              {nativeSupported ? (
                <button
                  type="button"
                  onClick={handleShareCardNative}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#267653] px-4 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
                >
                  <IconShare className="h-4 w-4" />
                  <span>Share Card Image</span>
                </button>
              ) : null}

              <div className={`grid gap-2 ${canCopyImage ? "grid-cols-2" : "grid-cols-1"}`}>
                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
                    nativeSupported
                      ? "border border-[#D5E1DA] bg-white text-[#172D24] hover:border-[#267653]"
                      : "bg-[#267653] text-white hover:bg-[#1D5D41]"
                  }`}
                >
                  {savedCard ? <IconCheck className="h-4 w-4" /> : <IconDownload className="h-4 w-4" />}
                  <span>{savedCard ? "PNG Saved!" : "Download PNG"}</span>
                </button>

                {canCopyImage ? (
                  <button
                    type="button"
                    onClick={handleCopyCardImage}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
                  >
                    {copiedImage ? (
                      <IconCheck className="h-4 w-4 text-[#267653]" />
                    ) : (
                      <IconCopy className="h-4 w-4" />
                    )}
                    <span>{copiedImage ? "Image Copied!" : "Copy Card Image"}</span>
                  </button>
                ) : null}
              </div>

              <p className="text-center text-[11px] text-[#4A6359]">
                1080×1080 spoiler-free PNG — ready for Instagram, YouTube, X, Discord &amp; WeChat.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4" role="tabpanel">
            {/* Share Text & Link Preview */}
            <div className="rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] p-3.5">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#172D24]">
                {shareText}
              </pre>
            </div>

            {/* Quick Copy Link & Copy Text */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#267653] px-3 text-xs font-bold text-white transition hover:bg-[#1D5D41]"
              >
                {copiedLink ? <IconCheck className="h-4 w-4" /> : <IconLink className="h-4 w-4" />}
                <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#D5E1DA] bg-white px-3 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                {copiedText ? (
                  <IconCheck className="h-4 w-4 text-[#267653]" />
                ) : (
                  <IconCopy className="h-4 w-4" />
                )}
                <span>{copiedText ? "Text Copied!" : "Copy Score Text"}</span>
              </button>
            </div>

            {/* Direct Social & Forum Buttons */}
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A6359]">
                Share Link to Social &amp; Forums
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

            {nativeSupported ? (
              <button
                type="button"
                onClick={handleNativeLinkShare}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#D5E1DA] bg-[#F3F6F4] px-4 text-xs font-bold text-[#172D24] transition hover:border-[#267653]"
              >
                <IconShare className="h-4 w-4" />
                <span>More Apps (System Share)</span>
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
