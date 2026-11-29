import { useEffect, useRef } from "react";

/**
 * Reveals the element the first time it scrolls into view. It sets data-reveal="pending" on an element that
 * starts out of view, "in" when it enters, and "shown" when focus reaches it first, which must show it at once.
 * The look of each state belongs to the element's CSS. Elements already in view, and reduced motion, get nothing.
 */
export function useRevealOnce<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (!element || reducedMotion || typeof IntersectionObserver === "undefined") return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "in";
        stop();
      },
      { root: document }
    );
    const onFocusIn = () => {
      element.dataset.reveal = "shown";
      stop();
    };
    function stop() {
      observer.disconnect();
      element?.removeEventListener("focusin", onFocusIn);
    }

    observer.observe(element);
    element.addEventListener("focusin", onFocusIn);
    return stop;
  }, []);

  return ref;
}
