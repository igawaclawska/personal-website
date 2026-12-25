import type { ReactNode } from "react";
import { useReveal } from "../hooks/useReveal";
import styles from "./SectionHeading.module.css";

type Props = {
  id: string;
  kicker: string;
  title: ReactNode;
  intro?: string;
  className?: string;
};

const SectionHeading = ({ id, kicker, title, intro, className = "" }: Props) => {
  const ref = useReveal<HTMLElement>();

  return (
    <header ref={ref} className={`${styles.sectionHeading} ${className}`}>
      <p className={styles.kicker}>{kicker}</p>
      <h2 id={id} className={styles.title} tabIndex={-1}>
        {title}
      </h2>
      {intro && <p className={styles.intro}>{intro}</p>}
    </header>
  );
};

export default SectionHeading;
