export type CommentStatus = "pending" | "approved";

export interface StoredComment {
  id: string;
  name: string;
  message: string;
  dateUtc: string;
  createdAt: string;
  updatedAt?: string;
  status: CommentStatus;
  editToken: string;
}

export interface PublicComment {
  id: string;
  name: string;
  message: string;
  dateUtc: string;
  createdAt: string;
  updatedAt?: string;
  status: CommentStatus;
  isOwner?: boolean;
}

export interface ModerationSettings {
  requireApproval: boolean;
}

export const COMMENTS_KV_KEY = "comments:recent:v1";
export const MODERATION_SETTINGS_KEY = "comments:moderation:settings:v1";
export const MAX_STORED_COMMENTS = 80;

const BLOCKED_TERMS = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "cunt",
  "nigger",
  "faggot",
  "retard",
  "porn",
  "viagra",
  "casino",
  "crypto",
  "backlink",
  "whatsapp",
  "telegram",
  "betting",
  "gambling",
];

// Matches bare domains like example.com, site.xyz, t.me/abc, bit.ly/xyz
const BARE_DOMAIN_REGEX =
  /\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|net|org|io|co|xyz|top|win|cn|ru|info|biz|me|tv|gg|ly|shop|site|online|vip|click|link|cc|uk|de|fr|app|dev|ai|pro|live|fun|store)\b/i;

const OBFUSCATED_LINK_REGEX =
  /(?:https?:\/\/|www\.|\[dot\]|\(dot\)|\bdot\s+(?:com|net|org|io|xyz|cn)\b|t\.me\/|wa\.me\/|discord\.gg\/)/i;

const EMAIL_OR_PROMO_HANDLE_REGEX =
  /(?:[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|(?:^|\s)@[a-z0-9_]{3,})/i;

const FLOOD_REPEAT_REGEX = /(.)\1{7,}/;

export function sanitizeCommentText(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function containsWholeWord(text: string, word: string): boolean {
  if (!word) return false;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${escaped}\\b`, "i");
  return re.test(text);
}

export function detectSpamOrLinks(text: string): string | null {
  if (OBFUSCATED_LINK_REGEX.test(text) || BARE_DOMAIN_REGEX.test(text)) {
    return "External links and domain names are not allowed in comments.";
  }
  if (EMAIL_OR_PROMO_HANDLE_REGEX.test(text)) {
    return "Please avoid posting email addresses or social handles in comments.";
  }
  if (FLOOD_REPEAT_REGEX.test(text)) {
    return "Please avoid repeated spam characters.";
  }
  const lower = text.toLowerCase();
  if (BLOCKED_TERMS.some((term) => containsWholeWord(lower, term))) {
    return "Please keep comments friendly and free of spam or promotional terms.";
  }
  return null;
}

export function generateEditToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function toPublicComment(c: StoredComment, isOwner: boolean = false): PublicComment {
  return {
    id: c.id,
    name: c.name,
    message: c.message,
    dateUtc: c.dateUtc,
    createdAt: c.createdAt,
    ...(c.updatedAt ? { updatedAt: c.updatedAt } : {}),
    status: c.status,
    ...(isOwner ? { isOwner: true } : {}),
  };
}

/** Normalizes legacy comments (created before moderation status existed) as approved */
export function normalizeStoredComment(raw: unknown): StoredComment | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<StoredComment>;
  if (typeof r.id !== "string" || typeof r.message !== "string") return null;
  return {
    id: r.id,
    name: typeof r.name === "string" ? r.name : "Anonymous Player",
    message: r.message,
    dateUtc: typeof r.dateUtc === "string" ? r.dateUtc : "",
    createdAt: typeof r.createdAt === "string" ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : undefined,
    status: r.status === "pending" ? "pending" : "approved",
    editToken: typeof r.editToken === "string" ? r.editToken : "",
  };
}
