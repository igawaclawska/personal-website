import {
  type MouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import profilePhoto from "../../assets/profile-photo-mini.png";
import { type ScrollEnd, cancelScroll, scrollPage, scrollToSection } from "../utils/scrollToSection";
import styles from "./Navbar.module.css";

// Home page sections in page order. Add About, Writing and Experience once the page has them.
const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const GITHUB_URL = "https://github.com/igawaclawska";
const MENU_ID = "site-menu";
// A section is active once its top has scrolled above this line, as a percentage of the viewport height.
const SPY_LINE_PERCENT = 45;

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

// The longest transition currently set on an element, in milliseconds; 0 with reduced motion.
const longestTransitionMs = (element: Element) =>
  Math.max(0, ...getComputedStyle(element).transitionDuration.split(",").map((value) => parseFloat(value) * 1000 || 0));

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
 * Every other route is a case study, so Work is current there.
 */
function useActiveSection(isHome: boolean) {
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

type SectionLinkProps = {
  id: SectionId;
  isHome: boolean;
  className?: string;
  ariaCurrent?: "true";
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  ref?: Ref<HTMLAnchorElement>;
  children: ReactNode;
};

// On the home page a hash link; elsewhere the router navigates to "/#id".
const SectionLink = ({ id, isHome, className, ariaCurrent, onClick, ref, children }: SectionLinkProps) =>
  isHome ? (
    <a ref={ref} href={`#${id}`} className={className} aria-current={ariaCurrent} onClick={onClick}>
      {children}
    </a>
  ) : (
    <RouterLink
      ref={ref}
      to={{ pathname: "/", hash: `#${id}` }}
      className={className}
      aria-current={ariaCurrent}
      onClick={onClick}
    >
      {children}
    </RouterLink>
  );

// An invisible semibold copy reserves the label's active width, so neighbouring links don't move when it turns semibold.
const SectionLabel = ({ text }: { text: string }) => (
  <span className={styles.label}>
    <span>{text}</span>
    <span className={styles.labelReserve} aria-hidden="true">
      {text}
    </span>
  </span>
);

const Navbar = () => {
  const isHome = useLocation().pathname === "/";
  const { active, select } = useActiveSection(isHome);
  const [menuOpen, setMenuOpen] = useState(false);
  // The panel leaves the accessibility tree only once its closing animation has finished.
  const [menuHidden, setMenuHidden] = useState(true);
  const hideMenuTimer = useRef(0);

  const navRef = useRef<HTMLElement>(null);
  const capRef = useRef<HTMLSpanElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef(new Map<SectionId, HTMLAnchorElement>());

  useLayoutEffect(() => {
    const cap = capRef.current;
    if (!cap) return;

    let cancelled = false;
    const place = () => {
      if (cancelled) return;
      const link = active ? linkRefs.current.get(active) : undefined;
      if (!link) {
        cap.dataset.visible = "false";
        return;
      }
      const wasHidden = cap.dataset.visible !== "true";
      cap.style.width = `${link.offsetWidth}px`;
      cap.style.transform = `translateX(${link.offsetLeft}px)`;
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

  const openMenu = () => {
    window.clearTimeout(hideMenuTimer.current);
    setMenuHidden(false);
    setMenuOpen(true);
  };

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    window.clearTimeout(hideMenuTimer.current);
    const duration = menuRef.current ? longestTransitionMs(menuRef.current) : 0;
    if (duration > 0) hideMenuTimer.current = window.setTimeout(() => setMenuHidden(true), duration);
    else setMenuHidden(true);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closeMenu();
      menuButtonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) closeMenu();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen, closeMenu]);

  // Links to other pages, and modified clicks that open a new tab, keep their default behaviour.
  const goToSection = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    const fromMenu = menuOpen;
    if (fromMenu) closeMenu();
    const element = document.getElementById(id);
    if (!isHome || !element || !isPlainClick(event)) return;

    event.preventDefault();
    // Replace, not push, so in-page jumps don't fill the back button history.
    window.history.replaceState(window.history.state, "", `#${id}`);
    const go = () => select(id, (onEnd) => scrollToSection(element, { onEnd }));
    // Close the menu first and scroll on the next frame, once the layout is stable.
    if (fromMenu) requestAnimationFrame(go);
    else go();
  };

  const goToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    if (menuOpen) closeMenu();
    if (!isHome || !isPlainClick(event)) return;

    event.preventDefault();
    window.history.replaceState(window.history.state, "", "/");
    select(null, (onEnd) => {
      scrollPage(() => 0, { onEnd });
      document.querySelector<HTMLElement>("#main h1")?.focus({ preventScroll: true });
    });
  };

  return (
    <nav ref={navRef} aria-label="Main" className={styles.nav}>
      <RouterLink to="/" className={styles.brand} onClick={goToTop}>
        <span className={styles.avatarBox}>
          <img className={styles.avatar} src={profilePhoto} alt="" width={36} height={36} />
        </span>
        Iga Waclawska
      </RouterLink>

      <div className={styles.sections}>
        <span ref={capRef} className={styles.cap} aria-hidden="true" />
        <ul className={styles.sectionList}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <SectionLink
                id={id}
                isHome={isHome}
                className={styles.sectionLink}
                ariaCurrent={active === id ? "true" : undefined}
                onClick={(event) => goToSection(event, id)}
                ref={(element) => {
                  if (element) linkRefs.current.set(id, element);
                  else linkRefs.current.delete(id);
                }}
              >
                <SectionLabel text={label} />
              </SectionLink>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.actions}>
        <a className={styles.github} href={GITHUB_URL}>
          GitHub
        </a>
        <SectionLink
          id="contact"
          isHome={isHome}
          className={styles.connect}
          onClick={(event) => goToSection(event, "contact")}
        >
          Let's connect
        </SectionLink>
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuButton}
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls={MENU_ID}
          onClick={menuOpen ? closeMenu : openMenu}
        >
          <svg
            className={styles.menuIcon}
            width="20"
            height="20"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path className={styles.menuLineTop} d="M3 5h14" />
            <path className={styles.menuLineMiddle} d="M3 10h14" />
            <path className={styles.menuLineBottom} d="M3 15h14" />
          </svg>
        </button>
      </div>

      <div ref={menuRef} id={MENU_ID} className={styles.menu} data-open={menuOpen} hidden={menuHidden}>
        <ul className={styles.menuList}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <SectionLink
                id={id}
                isHome={isHome}
                className={styles.menuLink}
                onClick={(event) => goToSection(event, id)}
              >
                {label}
              </SectionLink>
            </li>
          ))}
          <li>
            <a className={styles.menuLink} href={GITHUB_URL} onClick={closeMenu}>
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
