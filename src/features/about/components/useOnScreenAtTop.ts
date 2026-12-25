import { type RefObject, useLayoutEffect, useState } from "react";

export function useOnScreenAtTop(ref: RefObject<HTMLElement | null>, active: boolean) {
  const [onScreenAtTop, setOnScreenAtTop] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!active || !element) return;
    let mounted = true;

    const check = () => {
      if (mounted) setOnScreenAtTop(element.getBoundingClientRect().top + window.scrollY < window.innerHeight);
    };

    check();
    document.fonts?.ready.then(check);
    window.addEventListener("resize", check);
    return () => {
      mounted = false;
      window.removeEventListener("resize", check);
    };
  }, [ref, active]);

  return onScreenAtTop;
}
