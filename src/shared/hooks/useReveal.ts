import { useEffect, useRef } from "react";

// An element reveals when its top crosses 94% of the viewport height.
const REVEAL_LINE = 0.94;

// One controller for the whole page: one observer, and listeners only while something is still waiting.
const waiting = new Set<HTMLElement>();
let observer: IntersectionObserver | null = null;

const isAboveLine = (element: HTMLElement) => element.getBoundingClientRect().top < window.innerHeight * REVEAL_LINE;

// "shown" has no transition or animation, so the element is at once fully visible.
function reveal(element: HTMLElement, instant: boolean) {
  element.dataset.reveal = instant ? "shown" : "in";
  forget(element);
}

function forget(element: HTMLElement) {
  if (!waiting.delete(element)) return;
  observer?.unobserve(element);
  if (waiting.size === 0) stop();
}

function onFocusIn(event: FocusEvent) {
  for (const element of [...waiting]) {
    if (event.target instanceof Node && element.contains(event.target)) reveal(element, true);
  }
}

/**
 * Shows everything at or above the reveal line at once, including elements still fading in, so a jump such as
 * an anchor link never lands on a half-faded section.
 */
export function revealAboveFold() {
  for (const element of [...waiting]) {
    if (isAboveLine(element)) reveal(element, true);
  }
  document.querySelectorAll<HTMLElement>('[data-reveal="in"]').forEach((element) => {
    if (isAboveLine(element)) element.dataset.reveal = "shown";
  });
}

function start() {
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const element = entry.target;
        if (!(element instanceof HTMLElement)) continue;
        if (entry.isIntersecting) reveal(element, false);
        // An instant scroll can carry an element past the viewport without it ever intersecting.
        else if (entry.boundingClientRect.bottom <= 0) reveal(element, true);
      }
    },
    { rootMargin: `0px 0px -${Math.round((1 - REVEAL_LINE) * 100)}% 0px`, threshold: 0 }
  );
  document.addEventListener("focusin", onFocusIn);
  window.addEventListener("hashchange", revealAboveFold);
  document.documentElement.classList.add("reveal-on");
}

function stop() {
  observer?.disconnect();
  observer = null;
  document.removeEventListener("focusin", onFocusIn);
  window.removeEventListener("hashchange", revealAboveFold);
  document.documentElement.classList.remove("reveal-on");
}

/**
 * Fades the element up the first time it scrolls into view. Content stays visible unless JavaScript runs, motion
 * is allowed and the element starts below the reveal line; it is hidden with opacity only, so screen readers,
 * selection and find in page still reach it. The states are styled in index.css.
 * The "row" variant rises further, as an animation, so no transform is left behind to break a backdrop blur.
 */
export function useReveal<T extends HTMLElement>(variant?: "row") {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (!element || reducedMotion || typeof IntersectionObserver === "undefined" || isAboveLine(element)) return;

    if (variant) element.dataset.revealVariant = variant;
    element.dataset.reveal = "waiting";
    waiting.add(element);
    if (!observer) start();
    observer?.observe(element);

    return () => {
      if (element.dataset.reveal === "waiting") delete element.dataset.reveal;
      forget(element);
    };
  }, [variant]);

  return ref;
}
