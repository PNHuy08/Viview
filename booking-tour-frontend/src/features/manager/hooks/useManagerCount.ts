"use client";

import { useEffect, useState } from "react";

/**
 * Total count for a manager sidebar badge. `null` while loading or when the API fails, so no made-up
 * number is shown. Reloads whenever `eventName` is dispatched on `window` (see the notify* helpers).
 */
export function useManagerCount(loadCount: () => Promise<number>, eventName: string) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const total = await loadCount();
        if (!cancelled) setCount(total);
      } catch {
        if (!cancelled) setCount(null);
      }
    };

    load();
    window.addEventListener(eventName, load);

    return () => {
      cancelled = true;
      window.removeEventListener(eventName, load);
    };
    // loadCount is expected to be a stable module-level function
  }, [loadCount, eventName]);

  return count;
}
