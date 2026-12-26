import styles from "./PillLabel.module.css";

type Props = {
  text: string;
};

const PillLabel = ({ text }: Props) => (
  <span className={styles.label}>
    <span>{text}</span>
    <span className={styles.reserve} aria-hidden="true">
      {text}
    </span>
  </span>
);

export default PillLabel;
