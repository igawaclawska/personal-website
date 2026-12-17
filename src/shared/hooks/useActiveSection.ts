import { useCallback, useEffect, useRef, useState } from "react";
import { type ScrollEnd, cancelScroll } from "../utils/scrollToSection";

// Home page sections in page order. Add Writing once the page has it.
export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "work", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

// A section is active once its top has scrolled above this line, as a percentage of the viewport height.
const SPY_LINE_PERCENT = 45;

const isAtBottom = () =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

function sectionInView(): SectionId | null {
  const present = SECTIONS.flatMap(({ id }) => {
    const element = document.getElementById(id);
    return element ? [{ id, element }] : [];
  });
  if (present.length === 0) return null;
  // The last section can be too short to reach the line, so it is active at the bottom of the page.
  if (isAtBottom()) return present[present.length - 1].id;

  const line = (window.innerHeight * SPY_LINE_PERCENT) / 100;
  let current: SectionId | null = null;
  for (const { id, element } of present) {
    if (element.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}

/**
 * The section the header marks as current. On the home page a scroll-spy follows manual scrolling,
 * and `select` marks a clicked target straight away and pauses the spy until that scroll ends.
 * Every other route is a case study, so Projects (the work section) is current there.
 */
export function useActiveSection(isHome: boolean) {
  const [active, setActive] = useState<SectionId | null>(null);
  const activeRef = useRef<SectionId | null>(null);
  // True while a clicked link's scroll runs, so the spy doesn't step through the sections on the way.
  const lockedRef = useRef(false);

  const show = useCallback((id: SectionId | null) => {
    if (activeRef.current === id) return;
    activeRef.current = id;
    setActive(id);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    let frame = 0;
    let wasAtBottom = isAtBottom();
    const update = () => {
      frame = 0;
      if (!lockedRef.current) show(sectionInView());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Crossing the line changes an intersection; reaching the bottom of the page doesn't, so scroll checks that.
    const onScroll = () => {
      if (isAtBottom() === wasAtBottom) return;
      wasAtBottom = !wasAtBottom;
      schedule();
    };

    const headerOffset =
      getComputedStyle(document.documentElement).getPropertyValue("--header-offset").trim() || "0px";
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(schedule, {
            // An explicit root, because with the implicit one a cross-origin iframe (such as a preview panel)
            // measures against the top-level window and ignores rootMargin, so the line never registers.
            root: document,
            rootMargin: `-${headerOffset} 0px -${100 - SPY_LINE_PERCENT}% 0px`,
          });
    for (const { id } of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer?.observe(element);
    }

    schedule();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      // Leaving the page stops a scroll that is still running, so it can't carry on on the next page.
      cancelScroll();
      lockedRef.current = false;
    };
  }, [isHome, show]);

  /**
   * Marks `id` as current straight away, so the pill leads and the page follows, and pauses the spy until
   * `scroll` reports its end. A later click replaces the running scroll, so the last click wins.
   */
  const select = useCallback(
    (id: SectionId | null, scroll: (onEnd: ScrollEnd) => void) => {
      show(id);
      lockedRef.current = true;
      scroll((interrupted) => {
        lockedRef.current = false;
        // The user scrolled during the jump: the spy takes over straight away.
        if (interrupted) show(sectionInView());
      });
    },
    [show]
  );

  return { active: isHome ? active : "work", select };
}
