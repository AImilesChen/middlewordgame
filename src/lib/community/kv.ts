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
