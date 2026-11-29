import styles from "./PillLabel.module.css";

type Props = {
  text: string;
};

// An invisible semibold copy reserves the label's active width, so neighbouring items don't move when it turns semibold.
const PillLabel = ({ text }: Props) => (
  <span className={styles.label}>
    <span>{text}</span>
    <span className={styles.reserve} aria-hidden="true">
      {text}
    </span>
  </span>
);

export default PillLabel;
