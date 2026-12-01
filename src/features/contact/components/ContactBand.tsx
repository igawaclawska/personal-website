import { useId } from "react";
import Button from "../../../shared/components/Button";
import { useCursorParallax } from "../../../shared/hooks/useCursorParallax";
import { GITHUB_URL, LINKEDIN_URL } from "../../../shared/utils/profileLinks";
import styles from "./ContactBand.module.css";

// Line drawings behind the text, each drifting with the cursor by its own --depth.
const Decoration = () => (
  <div className={styles.decoration} aria-hidden="true">
    <span className={`${styles.shape} ${styles.bigCircle}`} />
    <span className={`${styles.shape} ${styles.smallCircle}`} />
    <svg className={`${styles.shape} ${styles.browser}`} viewBox="0 0 160 125" fill="none">
      <rect x="1" y="1" width="158" height="123" rx="12" />
      <path d="M1 28h158" />
      <circle cx="16" cy="14.5" r="4" />
      <circle cx="30" cy="14.5" r="4" />
      <circle cx="44" cy="14.5" r="4" />
      <path d="M18 52h96M18 72h124M18 92h70" strokeLinecap="round" />
    </svg>
    <span className={`${styles.shape} ${styles.dot}`} />
    <svg className={`${styles.shape} ${styles.prompt}`} viewBox="0 0 40 28" fill="none">
      <path d="M3 4l11 10L3 24M20 24h17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

// The header's Contact and Let's connect links scroll here and focus the heading.
const ContactBand = () => {
  const bandRef = useCursorParallax<HTMLElement>();
  const headingId = useId();

  return (
    <div className={`container ${styles.wrapper}`}>
      <section id="contact" ref={bandRef} className={styles.band} aria-labelledby={headingId}>
        <Decoration />
        <div className={styles.content}>
          <h2 id={headingId} className={styles.title} tabIndex={-1}>
            Let's build something people can actually use
          </h2>
          <p className={styles.text}>
            I'm open to software engineering roles. The quickest way to reach me is a message on LinkedIn.
          </p>
          <div className={styles.actions}>
            <Button variant="primary" onDark href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" arrow="→">
              Let's connect<span className="sr-only"> (opens in a new tab)</span>
            </Button>
            <Button variant="secondary" onDark href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactBand;
