import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import profilePhoto from "../../assets/profile-photo-navbar.webp";
import { SECTIONS, type SectionId, useActiveSection } from "../hooks/useActiveSection";
import { useSlidingCap } from "../hooks/useSlidingCap";
import { GITHUB_URL } from "../utils/profileLinks";
import { isPlainClick, scrollPage, scrollToSection } from "../utils/scrollToSection";
import Button from "./Button";
import PillLabel from "./PillLabel";
import SectionLink from "./SectionLink";
import SlidingCap from "./SlidingCap";
import styles from "./Navbar.module.css";

const MENU_ID = "site-menu";

// The longest transition currently set on an element, in milliseconds; 0 with reduced motion.
const longestTransitionMs = (element: Element) =>
  Math.max(0, ...getComputedStyle(element).transitionDuration.split(",").map((value) => parseFloat(value) * 1000 || 0));

const Navbar = () => {
  const isHome = useLocation().pathname === "/";
  const { active, select } = useActiveSection(isHome);
  const { capRef, itemRef } = useSlidingCap(active);
  const [menuOpen, setMenuOpen] = useState(false);
  // The panel leaves the accessibility tree only once its closing animation has finished.
  const [menuHidden, setMenuHidden] = useState(true);
  const hideMenuTimer = useRef(0);

  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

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
        <SlidingCap ref={capRef} />
        <ul className={styles.sectionList}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <SectionLink
                id={id}
                isHome={isHome}
                className={styles.sectionLink}
                ariaCurrent={active === id ? "true" : undefined}
                onClick={(event) => goToSection(event, id)}
                ref={itemRef(id)}
              >
                <PillLabel text={label} />
              </SectionLink>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.actions}>
        <a className={styles.github} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Button
          variant="navbar"
          {...(isHome ? { href: "#contact" } : { to: { pathname: "/", hash: "#contact" } })}
          className={styles.connect}
          onClick={(event: MouseEvent<HTMLAnchorElement>) => goToSection(event, "contact")}
        >
          Let's connect
        </Button>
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
            <a className={styles.menuLink} href={GITHUB_URL} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>
              GitHub <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
