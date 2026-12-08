import { DIFFICULTY_CONFIGS, type GameState, type Puzzle } from "../types";
import { getElapsedMs, isAssistedGame, isGameFinished } from "../game-engine";

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function getShareHeader(puzzle: Puzzle): string {
  if (puzzle.mode === "daily") {
    return `Middle Word Daily #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")}`;
  }
  if (puzzle.mode === "archive") {
    return `Middle Word Archive #${String(puzzle.puzzleNumber ?? 1).padStart(3, "0")} (${puzzle.date ?? ""})`;
  }
  if (puzzle.mode === "timed") {
    return `Middle Word Time Attack (${puzzle.timeLimitSeconds ?? 120}s)`;
  }
  if (puzzle.mode === "challenge") {
    return `Middle Word Challenge (${DIFFICULTY_CONFIGS[puzzle.difficulty].label})`;
  }
  return `Middle Word Unlimited (${DIFFICULTY_CONFIGS[puzzle.difficulty].label})`;
}

/**
 * Generates spoiler-free share text without leaking target, boundaries, or guessed words.
 * Trail mapping:
 * - later (guess was earlier, answer is later): 🟦
 * - earlier (guess was later, answer is earlier): 🟨
 * - exact (correct guess): 🟩
 */
export function buildShareText(
  state: GameState,
  puzzle: Puzzle,
  siteUrl: string = "https://middlewordgame.win"
): string {
  const won = state.status === "won";
  const guessFraction = won ? `${state.guesses.length}/${puzzle.maxGuesses}` : `X/${puzzle.maxGuesses}`;
  const elapsed = formatDuration(getElapsedMs(state, state.finishedAt));
  const hintLabel = state.hintsUsed === 1 ? "1 hint" : `${state.hintsUsed} hints`;
  const assistedTag = isAssistedGame(state) ? " (assisted)" : "";
  const timeoutTag = state.lostReason === "timeout" ? " · Time's up" : "";

  const header = getShareHeader(puzzle);

  const trail = state.guesses
    .map((g) => {
      if (g.direction === "exact") return "🟩";
      if (g.direction === "later") return "🟦";
      return "🟨";
    })
    .join("");

  return [
    header,
    `${guessFraction} guesses · ${elapsed} · ${hintLabel}${assistedTag}${timeoutTag}`,
    trail || "⬜",
    "Can you beat my score?",
    siteUrl,
  ].join("\n");
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export async function shareTextOrCopy(
  text: string,
  title: string = "Middle Word Game"
): Promise<"webshare" | "clipboard" | "failed"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text });
      return "webshare";
    } catch (err) {
      // User cancelled share sheet -> do not falsely report success
      if (err instanceof Error && err.name === "AbortError") {
        return "failed";
      }
      // Otherwise fall back to clipboard
    }
  }

  const copied = await copyToClipboard(text);
  return copied ? "clipboard" : "failed";
}

function drawShareCardCanvas(state: GameState, puzzle: Puzzle): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const finished = isGameFinished(state);
  const won = state.status === "won";
  const header = getShareHeader(puzzle);
  const guessFraction = won ? `${state.guesses.length}/${puzzle.maxGuesses}` : `X/${puzzle.maxGuesses}`;
  const elapsed = formatDuration(getElapsedMs(state, state.finishedAt));

  // Background
  ctx.fillStyle = "#172D24";
  ctx.fillRect(0, 0, 1080, 1080);

  // Inner Card
  ctx.fillStyle = "#F3F6F4";
  ctx.beginPath();
  ctx.roundRect(72, 72, 936, 936, 40);
  ctx.fill();

  // Brand pill (auto-sized from measured text width so letters never overflow)
  const brandLabel = "MIDDLE WORD GAME";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  const measuredBrandWidth = Math.ceil(ctx.measureText(brandLabel).width);
  const pillPadX = 30;
  const pillWidth = Math.max(368, measuredBrandWidth + pillPadX * 2);

  ctx.fillStyle = "#267653";
  ctx.beginPath();
  ctx.roundRect(128, 128, pillWidth, 64, 18);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(brandLabel, 128 + pillPadX, 128 + 33);
  ctx.textBaseline = "alphabetic";

  // Mode Header
  ctx.fillStyle = "#172D24";
  ctx.font = "700 44px system-ui, -apple-system, sans-serif";
  ctx.fillText(header, 128, 274);

  if (finished) {
    // Outcome Banner
    ctx.fillStyle = won ? "#267653" : "#B42318";
    ctx.font = "700 64px system-ui, -apple-system, sans-serif";
    ctx.fillText(won ? `Solved in ${guessFraction}` : "Not Solved", 128, 368);

    // Stat boxes
    const stats = [
      { label: "GUESSES", value: guessFraction },
      { label: "TIME", value: elapsed },
      { label: "HINTS", value: String(state.hintsUsed) },
    ];
    stats.forEach((item, idx) => {
      const x = 128 + idx * 284;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(x, 424, 256, 152, 24);
      ctx.fill();
      ctx.strokeStyle = "#D5E1DA";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#4A6359";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.label, x + 28, 474);

      ctx.fillStyle = "#172D24";
      ctx.font = "700 46px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.value, x + 28, 538);
    });

    // Direction Trail Blocks (spoiler-free)
    ctx.fillStyle = "#4A6359";
    ctx.font = "700 24px system-ui, -apple-system, sans-serif";
    ctx.fillText("GUESS TRAIL (SPOILER-FREE)", 128, 650);

    const blockSize = 60;
    const gap = 14;
    state.guesses.slice(0, 12).forEach((g, idx) => {
      const x = 128 + idx * (blockSize + gap);
      ctx.fillStyle =
        g.direction === "exact"
          ? "#267653"
          : g.direction === "later"
            ? "#387AC1"
            : "#E5A447";
      ctx.beginPath();
      ctx.roundRect(x, 680, blockSize, blockSize, 14);
      ctx.fill();
    });

    // Legend
    ctx.fillStyle = "#4A6359";
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    ctx.fillText("Blue = Later · Gold = Earlier · Green = Exact Match", 128, 792);

    // Footer CTA
    ctx.fillStyle = "#172D24";
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    ctx.fillText("Can you beat my score?", 128, 892);
  } else {
    // Invite Card when round is not finished yet (spoiler-free)
    ctx.fillStyle = "#267653";
    ctx.font = "700 58px system-ui, -apple-system, sans-serif";
    ctx.fillText("Find the Middle Word", 128, 366);

    const inviteStats = [
      { label: "GOAL", value: `${puzzle.maxGuesses} tries` },
      { label: "HINTS", value: `${puzzle.maxHints} max` },
      { label: "PRICE", value: "100% Free" },
    ];
    inviteStats.forEach((item, idx) => {
      const x = 128 + idx * 284;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(x, 424, 256, 152, 24);
      ctx.fill();
      ctx.strokeStyle = "#D5E1DA";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#4A6359";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.label, x + 28, 474);

      ctx.fillStyle = "#172D24";
      ctx.font = "700 40px system-ui, -apple-system, sans-serif";
      ctx.fillText(item.value, x + 28, 538);
    });

    ctx.fillStyle = "#4A6359";
    ctx.font = "500 30px system-ui, -apple-system, sans-serif";
    ctx.fillText("Guess the hidden English word hiding in strict", 128, 668);
    ctx.fillText("A–Z alphabetical order between two boundary words.", 128, 714);

    // Decorative spoiler-free trail icons
    const sampleColors = ["#387AC1", "#E5A447", "#387AC1", "#267653"];
    sampleColors.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(128 + idx * 74, 756, 56, 56, 14);
      ctx.fill();
    });

    ctx.fillStyle = "#172D24";
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    ctx.fillText("Play today's puzzle free in your browser:", 128, 892);
  }

  ctx.fillStyle = "#267653";
  ctx.font = "700 30px system-ui, -apple-system, sans-serif";
  ctx.fillText("middlewordgame.win", 128, 944);

  return canvas;
}

/**
 * Renders a spoiler-free 1080x1080 PNG score/invite card using HTML5 Canvas.
 * Never includes the target word, boundaries, or guessed words.
 */
export function renderShareCardPngDataUrl(state: GameState, puzzle: Puzzle): string | null {
  const canvas = drawShareCardCanvas(state, puzzle);
  if (!canvas) return null;
  return canvas.toDataURL("image/png");
}

export async function renderShareCardPngBlob(
  state: GameState,
  puzzle: Puzzle
): Promise<Blob | null> {
  const canvas = drawShareCardCanvas(state, puzzle);
  if (!canvas) return null;
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

export function getShareCardFilename(puzzle: Puzzle): string {
  return `middleword-${puzzle.mode}-${puzzle.date ?? puzzle.difficulty}.png`;
}

export function downloadShareCardPng(state: GameState, puzzle: Puzzle): boolean {
  const dataUrl = renderShareCardPngDataUrl(state, puzzle);
  if (!dataUrl) return false;
  try {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = getShareCardFilename(puzzle);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}

export async function copyShareCardImageToClipboard(
  state: GameState,
  puzzle: Puzzle
): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    typeof ClipboardItem === "undefined" ||
    !navigator.clipboard?.write
  ) {
    return false;
  }
  try {
    const blob = await renderShareCardPngBlob(state, puzzle);
    if (!blob) return false;
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return true;
  } catch {
    return false;
  }
}

export async function shareScoreCardImageFile(
  state: GameState,
  puzzle: Puzzle,
  title: string,
  text: string
): Promise<"shared" | "unsupported" | "cancelled"> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return "unsupported";
  }
  try {
    const blob = await renderShareCardPngBlob(state, puzzle);
    if (!blob) return "unsupported";
    const file = new File([blob], getShareCardFilename(puzzle), { type: "image/png" });
    if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [file] })) {
      return "unsupported";
    }
    await navigator.share({ title, text, files: [file] });
    return "shared";
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return "cancelled";
    }
    return "unsupported";
  }
}
