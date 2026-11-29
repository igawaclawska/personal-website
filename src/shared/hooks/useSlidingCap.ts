import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Slides a cap under the active item of a group, such as the navbar's section links or a row of filters.
 * Give a SlidingCap `capRef` and each item `itemRef(key)`; the cap takes the active item's position and size,
 * and fades out when no item is active. The cap and the items need the same positioned parent.
 */
export function useSlidingCap<K>(active: K | null) {
  const capRef = useRef<HTMLSpanElement>(null);
  const itemsRef = useRef(new Map<K, HTMLElement>());

  const itemRef = useCallback(
    (key: K) => (element: HTMLElement | null) => {
      if (element) itemsRef.current.set(key, element);
      else itemsRef.current.delete(key);
    },
    []
  );

  useLayoutEffect(() => {
    const cap = capRef.current;
    if (!cap) return;

    let cancelled = false;
    const place = () => {
      if (cancelled) return;
      const item = active === null ? undefined : itemsRef.current.get(active);
      if (!item) {
        cap.dataset.visible = "false";
        return;
      }
      const wasHidden = cap.dataset.visible !== "true";
      cap.style.width = `${item.offsetWidth}px`;
      cap.style.height = `${item.offsetHeight}px`;
      cap.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
      // Apply the position while hidden, so the cap fades in at its target instead of sliding there.
      if (wasHidden) cap.getBoundingClientRect();
      cap.dataset.visible = "true";
    };

    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", place);
    };
  }, [active]);

  return { capRef, itemRef };
}
