import styles from "./Glow.module.css";

type Props = {
  /** For the caller's own variants, such as a different layout on phones. */
  className?: string;
  /** Classes from the caller's module that place and size each blob. */
  peach: string;
  mint: string;
  sun: string;
};

// Three soft colour blobs behind a section. The parent needs position: relative and isolation: isolate,
// so the glow sits behind its content and not behind the page.
const Glow = ({ className = "", peach, mint, sun }: Props) => (
  <div className={`${styles.glow} ${className}`} aria-hidden="true">
    <span className={`${styles.blob} ${styles.peach} ${peach}`} />
    <span className={`${styles.blob} ${styles.mint} ${mint}`} />
    <span className={`${styles.blob} ${styles.sun} ${sun}`} />
  </div>
);

export default Glow;
