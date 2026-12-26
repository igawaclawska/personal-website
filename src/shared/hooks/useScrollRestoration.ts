import { useEffect, useLayoutEffect, useRef } from "react";
import { type NavigationType, useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "scroll-positions";
const USER_SCROLL_EVENTS = ["wheel", "touchmove", "keydown"] as const;
const RESTORE_WINDOW_MS = 1000;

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

export function useScrollRestoration() {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();
  const keyRef = useRef(key);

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
      if (navigationType !== "POP" && !hash) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const target = positions.get(key) ?? 0;
    const started = performance.now();
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, stop);
    };
    const restore = () => {
      if (Math.abs(window.scrollY - target) >= 1) window.scrollTo({ top: target, behavior: "instant" });
      if (performance.now() - started < RESTORE_WINDOW_MS) frame = requestAnimationFrame(restore);
      else stop();
    };
    for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, stop, { passive: true });
    restore();
    return stop;
  }, [key, hash, navigationType]);
}
