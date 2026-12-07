/**
 * 单进程内存限流。无登录，按客户端 IP 计数。
 * 适用于 MVP 单实例部署；多实例时应替换为 Redis 等共享存储。
 */

type Entry = {
  hits: number[];
};

type Store = {
  entries: Map<string, Entry>;
  globalDayKey: string;
  globalDayCount: number;
};

declare global {
  // eslint-disable-next-line no-var
  var __contextGapRateLimit: Store | undefined;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function getStore(): Store {
  if (!globalThis.__contextGapRateLimit) {
    globalThis.__contextGapRateLimit = {
      entries: new Map(),
      globalDayKey: "",
      globalDayCount: 0,
    };
  }
  return globalThis.__contextGapRateLimit;
}

function dayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export type RateLimitResult =
  | { allowed: true; remainingMinute: number; remainingDay: number }
  | { allowed: false; retryAfter: number; reason: "minute" | "day" | "global" };

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const perMinute = readInt("RATE_LIMIT_PER_MINUTE", 10);
  const perDay = readInt("RATE_LIMIT_PER_DAY", 50);
  const globalPerDay = readInt("GLOBAL_DAILY_LIMIT", 500);

  const store = getStore();
  const entry = store.entries.get(ip) ?? { hits: [] };

  // 只保留最近 24 小时
  const cutoff = now - DAY_MS;
  entry.hits = entry.hits.filter((t) => t > cutoff);

  const minuteCutoff = now - MINUTE_MS;
  const minuteHits = entry.hits.filter((t) => t > minuteCutoff);

  if (minuteHits.length >= perMinute) {
    const oldest = minuteHits[0];
    const retryAfter = Math.max(1, Math.ceil((oldest + MINUTE_MS - now) / 1000));
    store.entries.set(ip, entry);
    return { allowed: false, retryAfter, reason: "minute" };
  }

  if (entry.hits.length >= perDay) {
    const oldest = entry.hits[0];
    const retryAfter = Math.max(1, Math.ceil((oldest + DAY_MS - now) / 1000));
    store.entries.set(ip, entry);
    return { allowed: false, retryAfter, reason: "day" };
  }

  const today = dayKey(now);
  if (store.globalDayKey !== today) {
    store.globalDayKey = today;
    store.globalDayCount = 0;
  }

  if (store.globalDayCount >= globalPerDay) {
    const tomorrow = new Date(now);
    tomorrow.setUTCHours(24, 0, 0, 0);
    const retryAfter = Math.max(
      1,
      Math.ceil((tomorrow.getTime() - now) / 1000),
    );
    store.entries.set(ip, entry);
    return { allowed: false, retryAfter, reason: "global" };
  }

  entry.hits.push(now);
  store.entries.set(ip, entry);
  store.globalDayCount += 1;

  // 防御性清理，避免 Map 无限增长（保留最近 24h 内仍活跃的 IP）
  if (store.entries.size > 10_000) {
    for (const [key, value] of store.entries) {
      const fresh = value.hits.filter((t) => t > cutoff);
      if (fresh.length === 0) store.entries.delete(key);
      else value.hits = fresh;
    }
  }

  return {
    allowed: true,
    remainingMinute: Math.max(0, perMinute - (minuteHits.length + 1)),
    remainingDay: Math.max(0, perDay - (entry.hits.length + 1)),
  };
}
