import { revealAboveFold } from "../hooks/useReveal";

/** A primary-button click without modifier keys; other clicks keep the browser's default, such as a new tab. */
export const isPlainClick = (event: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** Called once when a page scroll ends: `interrupted` is true when the user took over before it arrived. */
export type ScrollEnd = (interrupted: boolean) => void;

// Duration grows with distance: short hops stay snappy and long jumps never drag.
const MIN_DURATION_MS = 450;
const MAX_DURATION_MS = 900;
const BASE_DURATION_MS = 300;
const DURATION_MS_PER_PX = 0.25;
const SCROLL_KEYS = new Set([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

// The same curve as the --ease-scroll token, cubic-bezier(0.65, 0, 0.35, 1).
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

let stopCurrent: (() => void) | null = null;

/** Stops a running page scroll where it is, without calling its onEnd. */
export function cancelScroll() {
  stopCurrent?.();
}

/**
 * Scrolls the page to `getTarget()`, which is read again every frame so the target can move while images load.
 * One requestAnimationFrame loop rather than `behavior: "smooth"`, whose speed varies by browser and can't be tuned.
 * It jumps instead when `animate` is false or reduced motion is on. A wheel, touch, scroll key or press on the
 * scrollbar stops it at once. Starting another scroll replaces this one, and this one's onEnd then never runs.
 */
export function scrollPage(
  getTarget: () => number,
  { onEnd, animate = true }: { onEnd?: ScrollEnd; animate?: boolean } = {}
) {
  cancelScroll();
  const target = () =>
    Math.max(0, Math.min(getTarget(), document.documentElement.scrollHeight - window.innerHeight));
  const start = window.scrollY;
  const distance = Math.abs(target() - start);

  if (!animate || prefersReducedMotion() || distance < 1) {
    window.scrollTo({ top: target(), behavior: "instant" });
    revealAboveFold();
    onEnd?.(false);
    return;
  }

  const duration = Math.min(
    MAX_DURATION_MS,
    Math.max(MIN_DURATION_MS, BASE_DURATION_MS + distance * DURATION_MS_PER_PX)
  );
  const startedAt = performance.now();
  let frame = 0;

  function stop() {
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", interrupt);
    window.removeEventListener("touchstart", interrupt);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("keydown", onKeyDown);
    stopCurrent = null;
  }
  function interrupt() {
    stop();
    onEnd?.(true);
  }
  function onPointerDown(event: PointerEvent) {
    const { clientWidth, clientHeight } = document.documentElement;
    if (event.clientX >= clientWidth || event.clientY >= clientHeight) interrupt();
  }
  function onKeyDown(event: KeyboardEvent) {
    if (SCROLL_KEYS.has(event.key)) interrupt();
  }
  function step(now: number) {
    const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
    window.scrollTo({ top: start + (target() - start) * easeInOutCubic(progress), behavior: "instant" });
    if (progress < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    stop();
    revealAboveFold();
    onEnd?.(false);
  }

  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("touchstart", interrupt, { passive: true });
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);
  frame = requestAnimationFrame(step);
  stopCurrent = stop;
}

/**
 * Scrolls an in-page target to the top of the viewport and moves focus to its heading.
 * It lands where the target's scroll-margin-top (the sticky header offset) puts it, as a native jump would.
 */
export function scrollToSection(
  element: HTMLElement,
  options?: { onEnd?: ScrollEnd; animate?: boolean }
) {
  const marginTop = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  scrollPage(() => window.scrollY + element.getBoundingClientRect().top - marginTop, options);
  element.querySelector<HTMLElement>("h1, h2")?.focus({ preventScroll: true });
}
