import { useEffect, useState } from "react";

/**
 * State that survives a page reload by keeping its value in this browser's
 * localStorage. Reads happen in an effect so server rendering stays clean.
 */
export function useStored<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init);

  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        setV(JSON.parse(raw) as T);
      } catch {
        /* keep the default when the saved value is damaged */
      }
    }
  }, [key]);

  const set = (n: T) => {
    setV(n);
    try {
      localStorage.setItem(key, JSON.stringify(n));
    } catch {
      alert("Няма място за още снимки.");
    }
  };

  return [v, set] as const;
}
