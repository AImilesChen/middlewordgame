import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface MinimalKVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

const memoryStore = new Map<string, string>();

const fallbackMemoryKv: MinimalKVNamespace = {
  async get(key: string) {
    return memoryStore.get(key) ?? null;
  },
  async put(key: string, value: string) {
    memoryStore.set(key, value);
  },
};

export async function getCommunityKv(): Promise<{ kv: MinimalKVNamespace; persistent: boolean }> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as Record<string, unknown> | undefined;
    const binding = env?.COMMUNITY_KV as MinimalKVNamespace | undefined;
    if (binding && typeof binding.get === "function" && typeof binding.put === "function") {
      return { kv: binding, persistent: true };
    }
  } catch {
    // Fallback for non-Cloudflare local runs
  }
  return { kv: fallbackMemoryKv, persistent: false };
}

export async function getCommentsAdminKey(): Promise<string | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as Record<string, unknown> | undefined;
    if (typeof env?.COMMENTS_ADMIN_KEY === "string" && env.COMMENTS_ADMIN_KEY.length > 0) {
      return env.COMMENTS_ADMIN_KEY;
    }
  } catch {
    // Fall back to process.env
  }
  if (typeof process.env.COMMENTS_ADMIN_KEY === "string" && process.env.COMMENTS_ADMIN_KEY.length > 0) {
    return process.env.COMMENTS_ADMIN_KEY;
  }
  return null;
}
