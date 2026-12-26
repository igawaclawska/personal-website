import styles from "./Glow.module.css";

type Props = {
  className?: string;
  peach: string;
  mint: string;
  sun: string;
};

const Glow = ({ className = "", peach, mint, sun }: Props) => (
  <div className={`${styles.glow} ${className}`} aria-hidden="true">
    <span className={`${styles.blob} ${styles.peach} ${peach}`} />
    <span className={`${styles.blob} ${styles.mint} ${mint}`} />
    <span className={`${styles.blob} ${styles.sun} ${sun}`} />
  </div>
);

export default Glow;
