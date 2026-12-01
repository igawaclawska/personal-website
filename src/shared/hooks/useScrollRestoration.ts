import { useEffect, useLayoutEffect, useRef } from "react";
import { type NavigationType, useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "scroll-positions";
const USER_SCROLL_EVENTS = ["wheel", "touchmove", "keydown"] as const;
// Content that renders after the route, such as the project list and its images, can leave the page too short
// at first, so a restore is re-applied for this long, unless the user scrolls.
const RESTORE_WINDOW_MS = 1000;

// Anything other than an object of numbers is ignored: the stored value is outside the app's control,
// and a bad one must not break every page load in the tab.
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

// Scroll positions by history entry (the router's location key). Kept for reloads in sessionStorage.
const positions = readPositions();

// Back/forward fire popstate. Before the first one, a POP location is the page the document loaded with.
let hasTraversedHistory = false;
window.addEventListener("popstate", () => {
  hasTraversedHistory = true;
});

const documentWasRestored = () =>
  (performance.getEntriesByType?.("navigation") ?? []).some(
    (entry) => "type" in entry && (entry.type === "reload" || entry.type === "back_forward")
  );

/**
 * Whether this navigation puts the reader back where they were (back/forward, or a reload),
 * so the page must not place the scroll itself.
 */
export function isRestoringScroll(key: string, navigationType: NavigationType): boolean {
  if (navigationType !== "POP") return false;
  return hasTraversedHistory || (positions.has(key) && documentWasRestored());
}

/**
 * Scroll restoration for BrowserRouter, which has no <ScrollRestoration>: back/forward and reloads return to the
 * saved position, and a new page without a hash starts at the top. Pages handle "/#id" arrivals themselves.
 * The browser's own restoration is off because, going back to a URL such as "/#work", Chrome jumps to the section.
 */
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
      } catch {
        // Storage full or blocked: the next visit starts at the top, as without restoration.
      }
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
