import type { Ref } from "react";
import styles from "./SlidingCap.module.css";

type Props = {
  ref: Ref<HTMLSpanElement>;
};

const SlidingCap = ({ ref }: Props) => <span ref={ref} className={styles.cap} aria-hidden="true" />;

export default SlidingCap;
