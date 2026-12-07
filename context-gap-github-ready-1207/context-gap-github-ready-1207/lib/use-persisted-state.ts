"use client";

import { useEffect, useState } from "react";

/**
 * 把表单状态缓存到 localStorage。
 * - 首次渲染用 initial，避免服务端/客户端 hydration 不一致。
 * - 挂载后读取缓存；只有读取完成后才写回，避免覆盖已有缓存。
 * - revive 用于把旧版本缓存合并进当前表单结构。
 */
export function usePersistedState<T>(
  key: string,
  initial: T | (() => T),
  revive?: (raw: unknown, fallback: T) => T,
) {
  const [state, setState] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const fallback =
      typeof initial === "function" ? (initial as () => T)() : initial;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        setState(revive ? revive(parsed, fallback) : (parsed as T));
      }
    } catch {
      // 忽略损坏的缓存
    }
    setHydrated(true);
    // initial 只在挂载时使用
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // localStorage 不可用时静默降级
    }
  }, [hydrated, key, state]);

  return [state, setState] as const;
}
