import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { EmailMessage } from "cloudflare:email";

export interface MinimalKVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete?(key: string): Promise<void>;
}

export interface MinimalSendEmailBinding {
  send(message: EmailMessage): Promise<void>;
}

interface CommunityEnv {
  COMMUNITY_KV?: MinimalKVNamespace;
  COMMENTS_ADMIN_KEY?: string;
  ADMIN_EMAIL?: MinimalSendEmailBinding;
}

const memoryStore = new Map<string, string>();

const fallbackKv: MinimalKVNamespace = {
  async get(key: string) {
    return memoryStore.get(key) ?? null;
  },
  async put(key: string, value: string) {
    memoryStore.set(key, value);
  },
  async delete(key: string) {
    memoryStore.delete(key);
  },
};

export async function getCommunityKv(): Promise<{
  kv: MinimalKVNamespace;
  isPersistent: boolean;
}> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as CommunityEnv | undefined;
    if (env?.COMMUNITY_KV) {
      return { kv: env.COMMUNITY_KV, isPersistent: true };
    }
  } catch {
    // Fallback to in-memory store during local Next dev/tests
  }
  return { kv: fallbackKv, isPersistent: false };
}

export async function getCommentsAdminKey(): Promise<string | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as CommunityEnv | undefined;
    if (env?.COMMENTS_ADMIN_KEY && env.COMMENTS_ADMIN_KEY.trim().length > 0) {
      return env.COMMENTS_ADMIN_KEY.trim();
    }
  } catch {
    // Fallback to process.env during local dev/tests
  }
  const envKey = process.env.COMMENTS_ADMIN_KEY?.trim();
  return envKey && envKey.length > 0 ? envKey : null;
}

export async function getAdminEmailBinding(): Promise<MinimalSendEmailBinding | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as CommunityEnv | undefined;
    if (env?.ADMIN_EMAIL && typeof env.ADMIN_EMAIL.send === "function") {
      return env.ADMIN_EMAIL;
    }
  } catch {
    // Not available outside Cloudflare Workers runtime
  }
  return null;
}
