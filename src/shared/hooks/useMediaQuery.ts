import { useCallback, useSyncExternalStore } from "react";

/** Whether the media query matches now, updated when it changes. False where matchMedia is missing. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener("change", onChange);
      return () => list?.removeEventListener("change", onChange);
    },
    [query],
  );
  const getSnapshot = () => window.matchMedia?.(query).matches ?? false;
  return useSyncExternalStore(subscribe, getSnapshot);
}
