import { useCallback, useEffect, useRef, useState } from "react";
import { type ScrollEnd, cancelScroll } from "../utils/scrollToSection";

export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "work", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

const SPY_LINE_PERCENT = 45;

const isAtBottom = () =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

function sectionInView(): SectionId | null {
  const present = SECTIONS.flatMap(({ id }) => {
    const element = document.getElementById(id);
    return element ? [{ id, element }] : [];
  });
  if (present.length === 0) return null;
  if (isAtBottom()) return present[present.length - 1].id;

  const line = (window.innerHeight * SPY_LINE_PERCENT) / 100;
  let current: SectionId | null = null;
  for (const { id, element } of present) {
    if (element.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}

export function useActiveSection(isHome: boolean) {
  const [active, setActive] = useState<SectionId | null>(null);
  const activeRef = useRef<SectionId | null>(null);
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
      cancelScroll();
      lockedRef.current = false;
    };
  }, [isHome, show]);

  const select = useCallback(
    (id: SectionId | null, scroll: (onEnd: ScrollEnd) => void) => {
      show(id);
      lockedRef.current = true;
      scroll((interrupted) => {
        lockedRef.current = false;
        if (interrupted) show(sectionInView());
      });
    },
    [show]
  );

  return { active: isHome ? active : "work", select };
}
