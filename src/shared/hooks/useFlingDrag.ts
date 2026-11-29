import { type PointerEvent as ReactPointerEvent, useEffect, useRef } from "react";

// Glide after release: speed is multiplied by FRICTION every frame until it drops below MIN_SPEED (px per frame).
const FRICTION = 0.92;
const MAX_GLIDE_FRAMES = 40;
const MIN_SPEED = 0.4;
// Tilt follows horizontal speed, within a smaller range while held than while gliding.
const TILT_DEG_PER_PX = 0.8;
const MAX_DRAG_TILT_DEG = 14;
const MAX_GLIDE_TILT_DEG = 18;
const PAUSE_BEFORE_RETURN_MS = 350;
const FRAME_MS = 1000 / 60;
// A pointer that hasn't moved for this long is being held still, so the speed is 0.
const STILL_AFTER_MS = 50;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const longestTransitionMs = (element: Element) =>
  Math.max(0, ...getComputedStyle(element).transitionDuration.split(",").map((value) => parseFloat(value) * 1000 || 0));

// The element's current translate and rotate, including a transition that is still running.
function currentPose(element: HTMLElement) {
  const style = getComputedStyle(element);
  const [x = 0, y = 0] = style.translate === "none" ? [] : style.translate.split(" ").map((value) => parseFloat(value) || 0);
  const rotation = style.rotate === "none" ? 0 : parseFloat(style.rotate) || 0;
  return { x, y, rotation };
}

/**
 * Lets a mouse or pen drag the element, which tilts with its speed, glides on with friction when released,
 * pauses, then springs home. It sets data-drag="dragging" while it is held or gliding and data-drag="returning"
 * on the way home; the styles for both, including the spring transition, belong to the element's CSS.
 * Touch and reduced motion get nothing, so touch scrolling is never blocked.
 */
export function useFlingDrag<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  const onPointerDown = (event: ReactPointerEvent<T>) => {
    const target = ref.current;
    if (!enabled || !target || event.pointerType === "touch" || event.button !== 0 || prefersReducedMotion()) {
      return;
    }
    // A non-null copy: the functions below are hoisted, so they don't see the check above.
    const element: T = target;

    // Grabbing it again mid-glide or mid-return picks it up where it is.
    stopRef.current?.();
    let { x, y, rotation } = currentPose(element);
    const pointerId = event.pointerId;
    const offsetX = event.clientX - x;
    const offsetY = event.clientY - y;
    let pointerX = event.clientX;
    let pointerY = event.clientY;
    let lastMoveAt = event.timeStamp;
    let vx = 0;
    let vy = 0;
    let held = true;
    let moved = false;
    let glideFrames = 0;
    let frame = 0;
    let timer = 0;

    const apply = () => {
      element.style.translate = `${x}px ${y}px`;
      element.style.rotate = `${rotation}deg`;
    };

    function onMove(move: PointerEvent) {
      if (move.pointerId !== pointerId) return;
      const frames = Math.max(move.timeStamp - lastMoveAt, 1) / FRAME_MS;
      // Smoothed, so one slow event doesn't zero the speed of a fling.
      vx = vx * 0.4 + ((move.clientX - pointerX) / frames) * 0.6;
      vy = vy * 0.4 + ((move.clientY - pointerY) / frames) * 0.6;
      pointerX = move.clientX;
      pointerY = move.clientY;
      lastMoveAt = move.timeStamp;
    }

    function onRelease(release: PointerEvent) {
      if (release.pointerId !== pointerId) return;
      held = false;
      removePointerListeners();
      // A press without a drag leaves the card where it was.
      if (!moved) stop(true);
    }

    function removePointerListeners() {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onRelease);
      element.removeEventListener("pointercancel", onRelease);
    }

    function step() {
      if (held) {
        const nextX = pointerX - offsetX;
        const nextY = pointerY - offsetY;
        if (nextX !== x || nextY !== y) moved = true;
        x = nextX;
        y = nextY;
        if (performance.now() - lastMoveAt > STILL_AFTER_MS) {
          vx = 0;
          vy = 0;
        }
        rotation = clamp(vx * TILT_DEG_PER_PX, MAX_DRAG_TILT_DEG);
      } else {
        vx *= FRICTION;
        vy *= FRICTION;
        x += vx;
        y += vy;
        glideFrames += 1;
        rotation = clamp(vx * TILT_DEG_PER_PX, MAX_GLIDE_TILT_DEG);
        if (glideFrames >= MAX_GLIDE_FRAMES || Math.hypot(vx, vy) < MIN_SPEED) {
          apply();
          frame = 0;
          timer = window.setTimeout(returnHome, PAUSE_BEFORE_RETURN_MS);
          return;
        }
      }
      apply();
      frame = requestAnimationFrame(step);
    }

    function returnHome() {
      element.dataset.drag = "returning";
      element.style.translate = "0px 0px";
      element.style.rotate = "0deg";
      element.addEventListener("transitionend", onReturned);
      // In case transitionend never comes, such as when the card was already home.
      timer = window.setTimeout(() => stop(true), longestTransitionMs(element) + 100);
    }

    function onReturned(transition: TransitionEvent) {
      if (transition.target === element && transition.propertyName === "translate") stop(true);
    }

    // Stops all motion. `settle` also clears the drag styles, for when the card is home or never moved.
    function stop(settle = false) {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      removePointerListeners();
      element.removeEventListener("transitionend", onReturned);
      if (settle) {
        delete element.dataset.drag;
        element.style.translate = "";
        element.style.rotate = "";
      }
      stopRef.current = null;
    }

    // Set before the browser's default mousedown handling, so the press doesn't start a text selection.
    element.dataset.drag = "dragging";
    apply();
    element.setPointerCapture(pointerId);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onRelease);
    element.addEventListener("pointercancel", onRelease);
    frame = requestAnimationFrame(step);
    stopRef.current = () => stop();
  };

  return { ref, onPointerDown };
}
