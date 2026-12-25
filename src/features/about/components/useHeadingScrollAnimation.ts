import { useLayoutEffect, useRef } from "react";
import { useMediaQuery } from "../../../shared/hooks/useMediaQuery";
import { type Offset, TIMELINE_START, headingFrame, startScaleFor, wrappedOffsets } from "./headingTimeline";
import { useOnScreenAtTop } from "./useOnScreenAtTop";

const ANIMATION_QUERY = "(min-width: 761px) and (prefers-reduced-motion: no-preference)";
const PIN_LENGTH = 1.2; // in viewport heights

const clear = (element: HTMLElement, ...names: string[]) => {
  for (const name of names) element.style.removeProperty(name);
};

/**
 * Pins the section heading inside the stage and plays it in step with the scroll (headingTimeline), on wide
 * screens without reduced motion, when the heading starts below the fold. The stage styles in
 * AboutSection.module.css apply only while `enabled`.
 */
export function useHeadingScrollAnimation() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const animationAllowed = useMediaQuery(ANIMATION_QUERY);
  // In a tall window the heading is on screen at the top of the page, where it would wait hidden for a scroll.
  const onScreenAtTop = useOnScreenAtTop(stageRef, animationAllowed);
  const enabled = animationAllowed && !onScreenAtTop;

  // A layout effect, so the tall stage exists before the first paint and before hash scrolls and scroll
  // restoration place the page: it moves every section below this one.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const head = stage?.querySelector<HTMLElement>("header");
    const title = head?.querySelector<HTMLElement>("h2");
    if (!enabled || !section || !stage || !head || !title) return;
    const phrases = Array.from(title.querySelectorAll<HTMLElement>(":scope > span"));

    let run = 1;
    let top = 0;
    let startScale = 1;
    let offsets: Offset[] = [];
    let applied = Number.NaN;
    let frame = 0;
    let active = true;

    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(TIMELINE_START, (top - stage.getBoundingClientRect().top) / run));
      if (progress === applied) return;
      applied = progress;

      const state = headingFrame(progress, startScale, offsets);
      phrases.forEach((phrase, index) => {
        const { opacity, x, y } = state.phrases[index];
        phrase.style.setProperty("--phrase-opacity", opacity.toFixed(3));
        phrase.style.setProperty("--phrase-x", `${x.toFixed(1)}px`);
        phrase.style.setProperty("--phrase-y", `${y.toFixed(1)}px`);
      });
      title.style.setProperty("--title-scale", state.scale.toFixed(4));
      head.style.setProperty("--text-opacity", state.textOpacity.toFixed(3));
      head.style.setProperty("--text-rise", `${state.textRise.toFixed(1)}px`);
    };

    const measure = () => {
      if (!active) return;
      section.style.removeProperty("scroll-margin-top");
      const staticMargin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const stageOffset = stage.getBoundingClientRect().top - section.getBoundingClientRect().top;
      const headerOffset =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-offset")) || 0;
      const viewport = window.innerHeight;
      const height = head.offsetHeight;
      const boxes = phrases.map(({ offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height }) => ({
        left, top, width, height,
      }));
      startScale = startScaleFor(stage.clientWidth, boxes);
      offsets = wrappedOffsets(boxes, parseFloat(getComputedStyle(title).fontSize), stage.clientWidth / startScale);

      run = Math.max(1, Math.round(viewport * PIN_LENGTH));
      top = Math.max(headerOffset, Math.round((viewport - height) / 2));
      stage.style.setProperty("--head-height", `${height}px`);
      stage.style.setProperty("--pin-length", `${run}px`);
      stage.style.setProperty("--pin-top", `${top}px`);
      // Anchor jumps to the section (scrollToSection, native #about) land past the pin, with the heading where a
      // jump to the static section puts it: its stylesheet scroll margin, shifted by the pinned run. On a short
      // screen the pin releases above that spot, so they land where it releases.
      section.style.setProperty("scroll-margin-top", `${Math.min(staticMargin, top - stageOffset) - run}px`);
      applied = Number.NaN;
      update();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      clear(stage, "--head-height", "--pin-length", "--pin-top");
      clear(head, "--text-opacity", "--text-rise");
      clear(title, "--title-scale");
      phrases.forEach((phrase) => clear(phrase, "--phrase-opacity", "--phrase-x", "--phrase-y"));
      clear(section, "scroll-margin-top");
    };
  }, [enabled]);

  return { sectionRef, stageRef, enabled };
}
