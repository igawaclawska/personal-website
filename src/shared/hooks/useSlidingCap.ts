import { useCallback, useLayoutEffect, useRef } from "react";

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
