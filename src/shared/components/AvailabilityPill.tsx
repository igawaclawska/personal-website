import styles from "./AvailabilityPill.module.css";

type Props = {
  text: string;
  shortText: string;
};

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
