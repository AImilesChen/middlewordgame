import {
  DICTIONARY_VERSION,
  type Difficulty,
  type GameState,
  type Puzzle,
} from "../types";
import type { LoadedGameAssets } from "../dictionary/loader";
import { generatePuzzle } from "../puzzle-generator";
import { getElapsedMs } from "../game-engine";

export interface ChallengeScoreSummary {
  won: boolean;
  guesses: number;
  hints: number;
  elapsedMs: number;
}

export interface ChallengePayload {
  v: 1;
  seed: string;
  difficulty: Difficulty;
  dictionaryVersion: string;
  challenger?: ChallengeScoreSummary;
}

interface WireChallenge {
  v: 1;
  s: string;
  d: Difficulty;
  dv: string;
  c?: {
    w: 0 | 1;
    g: number;
    h: number;
    t: number;
  };
}

function toBase64Url(input: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(input, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(padded, "base64").toString("utf8");
  }
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a Friend Challenge link payload without ever including the target answer.
 */
export function encodeChallengePayload(payload: ChallengePayload): string {
  const wire: WireChallenge = {
    v: 1,
    s: payload.seed,
    d: payload.difficulty,
    dv: payload.dictionaryVersion,
    ...(payload.challenger
      ? {
          c: {
            w: payload.challenger.won ? 1 : 0,
            g: Math.max(0, Math.min(20, Math.round(payload.challenger.guesses))),
            h: Math.max(0, Math.min(10, Math.round(payload.challenger.hints))),
            t: Math.max(0, Math.min(86_400_000, Math.round(payload.challenger.elapsedMs))),
          },
        }
      : {}),
  };
  return toBase64Url(JSON.stringify(wire));
}

export function decodeChallengePayload(
  token: string
): { ok: true; payload: ChallengePayload } | { ok: false; reason: string } {
  if (!token || typeof token !== "string" || token.length > 512) {
    return { ok: false, reason: "Invalid or missing challenge code." };
  }
  if (!/^[A-Za-z0-9_-]+$/.test(token)) {
    return { ok: false, reason: "Challenge link contains unsupported characters." };
  }

  try {
    const raw = fromBase64Url(token);
    const parsed = JSON.parse(raw) as Partial<WireChallenge>;

    if (parsed.v !== 1) {
      return { ok: false, reason: "Unsupported challenge link version." };
    }
    if (typeof parsed.s !== "string" || parsed.s.length < 4 || parsed.s.length > 80) {
      return { ok: false, reason: "Challenge seed is missing or malformed." };
    }
    const validDiffs: Difficulty[] = ["easy", "classic", "hard"];
    if (typeof parsed.d !== "string" || !validDiffs.includes(parsed.d)) {
      return { ok: false, reason: "Challenge difficulty is invalid." };
    }
    if (parsed.dv !== DICTIONARY_VERSION) {
      return {
        ok: false,
        reason: `This challenge requires dictionary version "${String(parsed.dv)}", which is unavailable.`,
      };
    }

    let challenger: ChallengeScoreSummary | undefined;
    if (parsed.c) {
      if (
        (parsed.c.w !== 0 && parsed.c.w !== 1) ||
        typeof parsed.c.g !== "number" ||
        typeof parsed.c.h !== "number" ||
        typeof parsed.c.t !== "number"
      ) {
        return { ok: false, reason: "Challenger score data is malformed." };
      }
      challenger = {
        won: parsed.c.w === 1,
        guesses: parsed.c.g,
        hints: parsed.c.h,
        elapsedMs: parsed.c.t,
      };
    }

    return {
      ok: true,
      payload: {
        v: 1,
        seed: parsed.s,
        difficulty: parsed.d,
        dictionaryVersion: parsed.dv,
        challenger,
      },
    };
  } catch {
    return { ok: false, reason: "Could not decode this challenge link." };
  }
}

export function createChallengeSeed(difficulty: Difficulty): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `ch-${difficulty[0]}-${ts}-${rand}`;
}

export function resolveChallengePuzzle(
  assets: LoadedGameAssets,
  payload: ChallengePayload
): Puzzle {
  return generatePuzzle({
    dict: assets.dict,
    answers: assets.answers,
    difficulty: payload.difficulty,
    mode: "challenge",
    seed: `middlewordgame:challenge:${payload.dictionaryVersion}:${payload.difficulty}:${payload.seed}`,
    id: `challenge-${payload.dictionaryVersion}-${payload.seed}`,
  });
}

export function buildChallengeUrl(
  payload: ChallengePayload,
  siteUrl: string = "https://middlewordgame.win"
): string {
  const token = encodeChallengePayload(payload);
  return `${siteUrl.replace(/\/$/, "")}/challenge?c=${token}`;
}

export function summarizeGameForChallenge(state: GameState): ChallengeScoreSummary {
  return {
    won: state.status === "won",
    guesses: state.guesses.length,
    hints: state.hintsUsed,
    elapsedMs: getElapsedMs(state, state.finishedAt),
  };
}

export type ChallengeOutcome = "player_won" | "challenger_won" | "tie";

/**
 * Compares two finished runs on the same challenge puzzle:
 * 1. Won beats Lost
 * 2. Fewer guesses wins (if both won)
 * 3. Fewer hints wins
 * 4. Faster time wins
 */
export function compareChallengeResults(
  challenger: ChallengeScoreSummary,
  player: ChallengeScoreSummary
): { outcome: ChallengeOutcome; reason: string } {
  if (player.won && !challenger.won) {
    return { outcome: "player_won", reason: "You solved the puzzle and the challenger did not." };
  }
  if (!player.won && challenger.won) {
    return { outcome: "challenger_won", reason: "The challenger solved the puzzle." };
  }
  if (!player.won && !challenger.won) {
    return { outcome: "tie", reason: "Neither player found the hidden word." };
  }

  if (player.guesses !== challenger.guesses) {
    return player.guesses < challenger.guesses
      ? {
          outcome: "player_won",
          reason: `You won in fewer guesses (${player.guesses} vs ${challenger.guesses}).`,
        }
      : {
          outcome: "challenger_won",
          reason: `Challenger solved it in fewer guesses (${challenger.guesses} vs ${player.guesses}).`,
        };
  }

  if (player.hints !== challenger.hints) {
    return player.hints < challenger.hints
      ? {
          outcome: "player_won",
          reason: `Same guesses, but you used fewer hints (${player.hints} vs ${challenger.hints}).`,
        }
      : {
          outcome: "challenger_won",
          reason: `Same guesses, and challenger used fewer hints (${challenger.hints} vs ${player.hints}).`,
        };
  }

  if (player.elapsedMs !== challenger.elapsedMs) {
    return player.elapsedMs < challenger.elapsedMs
      ? { outcome: "player_won", reason: "Same guesses and hints, and you finished faster!" }
      : { outcome: "challenger_won", reason: "Same guesses and hints, and challenger finished faster." };
  }

  return { outcome: "tie", reason: "Exact tie on guesses, hints, and time!" };
}
