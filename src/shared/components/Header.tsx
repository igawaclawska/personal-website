import { type ReactNode, useEffect, useRef } from "react";
import styles from "./Header.module.css";

type Props = {
  children: ReactNode | ReactNode[];
};

// The capsule turns white past 8px and only goes back to transparent at 2px or less,
// so a trackpad wobbling around the threshold can't make it flicker.
const SCROLLED_AFTER_PX = 8;
const TOP_AT_PX = 2;

// "glass" (on) makes the scrolled capsule translucent and blurred, except over sections
// marked data-header-theme="dark", with reduced transparency, or where backdrop-filter isn't supported. "solid" is plain white, as in the original design.
const SURFACE: "solid" | "glass" = "glass";

const Header = ({ children }: Props) => {
  const headerRef = useRef<HTMLElement>(null);

  // Data attributes instead of React state, so scrolling never re-renders the page.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const wasScrolled = header.dataset.scrolled === "true";
      const threshold = wasScrolled ? TOP_AT_PX : SCROLLED_AFTER_PX;
      header.dataset.scrolled = String(window.scrollY > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Marks when a dark section is under the capsule: a 1px line at the header's vertical centre.
  useEffect(() => {
    const header = headerRef.current;
    const darkSections = document.querySelectorAll('[data-header-theme="dark"]');
    if (!header || darkSections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const under = new Set<Element>();
    let observer: IntersectionObserver | null = null;
    const watch = () => {
      observer?.disconnect();
      under.clear();
      const { top, height } = header.getBoundingClientRect();
      const line = Math.round(top + height / 2);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) under.add(entry.target);
            else under.delete(entry.target);
          }
          header.dataset.overDark = String(under.size > 0);
        },
        { root: document, rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px 0px` }
      );
      for (const section of darkSections) observer.observe(section);
    };

    watch();
    window.addEventListener("resize", watch);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", watch);
    };
  }, []);

  return (
    <header ref={headerRef} className={styles.header} data-surface={SURFACE}>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>
      {children}
    </header>
  );
};

export default Header;
