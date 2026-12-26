import { useEffect, useLayoutEffect, useRef } from "react";
import { type NavigationType, useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "scroll-positions";
const USER_SCROLL_EVENTS = ["wheel", "touchmove", "keydown"] as const;

const readPositions = (): Map<string, number> => {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    if (typeof stored !== "object" || stored === null || Array.isArray(stored)) return new Map();
    return new Map(
      Object.entries(stored).filter((entry): entry is [string, number] => Number.isFinite(entry[1]))
    );
  } catch {
    return new Map();
  }
};

const positions = readPositions();

let hasTraversedHistory = false;
window.addEventListener("popstate", () => {
  hasTraversedHistory = true;
});

const documentWasRestored = () =>
  (performance.getEntriesByType?.("navigation") ?? []).some(
    (entry) => "type" in entry && (entry.type === "reload" || entry.type === "back_forward")
  );

export function isRestoringScroll(key: string, navigationType: NavigationType): boolean {
  if (navigationType !== "POP") return false;
  return hasTraversedHistory || (positions.has(key) && documentWasRestored());
}

export function useScrollRestoration(ready: boolean) {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();
  const keyRef = useRef(key);
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const save = () => {
      positions.set(keyRef.current, Math.round(window.scrollY));
    };
    const persist = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(positions)));
      } catch {}
    };
    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("scroll", save);
      window.removeEventListener("pagehide", persist);
    };
  }, []);

  useLayoutEffect(() => {
    keyRef.current = key;
    if (!isRestoringScroll(key, navigationType)) {
      targetRef.current = null;
      if (navigationType !== "POP" && !hash) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    targetRef.current = positions.get(key) ?? 0;
    const cancel = () => {
      targetRef.current = null;
    };
    for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, cancel, { passive: true });
    return () => {
      for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, cancel);
    };
  }, [key, hash, navigationType]);

  useLayoutEffect(() => {
    if (!ready) return;
    let current = true;
    const restore = () => {
      const target = targetRef.current;
      if (!current || target === null) return;
      targetRef.current = null;
      window.scrollTo({ top: target, behavior: "instant" });
    };

    if (document.fonts?.status === "loading") document.fonts.ready.then(restore);
    else restore();
    return () => {
      current = false;
    };
  }, [ready, key]);
}
