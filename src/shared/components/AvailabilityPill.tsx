import styles from "./AvailabilityPill.module.css";

type Props = {
  /** Read by screen readers at every width, and shown above 520px. */
  text: string;
  /** Shown instead on narrow screens, so the pill stays on one line. */
  shortText: string;
};

// A static status label: not a link and not focusable.
const AvailabilityPill = ({ text, shortText }: Props) => (
  <p className={styles.availability}>
    <span className={styles.dot} aria-hidden="true" />
    <span className={styles.long}>{text}</span>
    <span className={styles.short} aria-hidden="true">
      {shortText}
    </span>
  </p>
);

export default AvailabilityPill;
