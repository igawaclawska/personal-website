import type { Ref } from "react";
import styles from "./SlidingCap.module.css";

type Props = {
  /** From useSlidingCap, which positions it. */
  ref: Ref<HTMLSpanElement>;
};

// The peach pill behind the active item of a group. Items sit above it with z-index: var(--z-raised).
const SlidingCap = ({ ref }: Props) => <span ref={ref} className={styles.cap} aria-hidden="true" />;

export default SlidingCap;
