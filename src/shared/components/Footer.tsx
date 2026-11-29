import type { MouseEvent } from "react";
import { scrollPage } from "../utils/scrollToSection";
import { GITHUB_URL, LINKEDIN_URL } from "../utils/profileLinks";
import styles from "./Footer.module.css";

type Props = {
  /** The home page's contact band floats over the top of the footer's dark background. */
  underBand?: boolean;
};

// Modified clicks keep the default behaviour, such as opening in a new tab.
const backToTop = (event: MouseEvent<HTMLAnchorElement>) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  scrollPage(() => 0);
  document.querySelector<HTMLElement>("#main h1")?.focus({ preventScroll: true });
};

const Footer = ({ underBand = false }: Props) => {
  const year = new Date().getFullYear();

  return (
    <footer className={`${styles.footer} ${underBand ? styles.underBand : ""}`}>
      <div className={`container ${styles.content}`}>
        <p className={styles.copyright}>© {year} Iga Waclawska</p>
        <nav aria-label="Footer">
          {/* role="list": Safari drops list semantics from a list without bullets. */}
          <ul className={styles.links} role="list">
            <li>
              <a className={styles.link} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a className={styles.link} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a className={styles.link} href="#top" onClick={backToTop}>
                Back to top
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
