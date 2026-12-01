import { useEffect, useRef } from "react";

/**
 * Sets --cursor-x and --cursor-y on the element to the mouse's position over it, from -0.5 to 0.5, once per frame,
 * and data-cursor while the mouse is over it. Children turn these into offsets in CSS. On leaving, both return to 0;
 * the easing back belongs to the CSS. Touch devices and reduced motion get nothing.
 */
export function useCursorParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    const allowed = window.matchMedia?.("(hover: hover) and (prefers-reduced-motion: no-preference)").matches;
    if (!element || !allowed) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      element.style.setProperty("--cursor-x", String(x));
      element.style.setProperty("--cursor-y", String(y));
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = element.getBoundingClientRect();
      x = (event.clientX - box.left) / box.width - 0.5;
      y = (event.clientY - box.top) / box.height - 0.5;
      element.dataset.cursor = "";
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      delete element.dataset.cursor;
      x = 0;
      y = 0;
      apply();
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return ref;
}
