import { useEffect } from "react";

const PRESS_LIMIT_MS = 150;

// Cap keyboard feedback so a held key cannot leave a control squished after activation.
// Touch needs an explicit marker because browsers vary in when they apply :active.
export function usePressFeedback() {
  useEffect(() => {
    let pressed: HTMLElement | null = null;
    let releaseTimer = 0;
    let pressedPointer: number | null = null;

    const release = () => {
      window.clearTimeout(releaseTimer);
      pressed?.removeAttribute("data-pressed");
      pressed = null;
      pressedPointer = null;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.repeat || !(target instanceof HTMLElement)) return;
      if (target.getAttribute("aria-disabled") === "true") return;
      const isButton = target instanceof HTMLButtonElement;
      if (isButton && target.disabled) return;
      const isLink = target instanceof HTMLAnchorElement && target.hasAttribute("href");
      if (!((event.key === "Enter" && (isButton || isLink)) || (event.key === " " && isButton))) return;
      release();
      pressed = target;
      target.dataset.pressed = "true";
      releaseTimer = window.setTimeout(release, PRESS_LIMIT_MS);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLButtonElement | HTMLAnchorElement>("button, a[href]");
      if (!target || target.getAttribute("aria-disabled") === "true") return;
      if (target instanceof HTMLButtonElement && target.disabled) return;
      release();
      pressed = target;
      pressedPointer = event.pointerId;
      target.dataset.pressed = "true";
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (event.pointerId === pressedPointer) release();
    };
    const onTouchStart = () => {
      if (pressedPointer === null) release();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.target === pressed) release();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", release);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerup", onPointerEnd);
    document.addEventListener("pointercancel", onPointerEnd);
    // A document touch listener also enables native :active feedback on iOS Safari.
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("blur", release);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", release);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerEnd);
      document.removeEventListener("pointercancel", onPointerEnd);
      document.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("blur", release);
      release();
    };
  }, []);
}
