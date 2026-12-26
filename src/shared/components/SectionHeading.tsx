import type { ReactNode } from "react";
import { useReveal } from "../hooks/useReveal";
import styles from "./SectionHeading.module.css";

type Props = {
  id: string;
  kicker: string;
  title: ReactNode;
  intro?: string;
  size?: "section" | "case";
  reveal?: boolean;
  className?: string;
};

const SectionHeading = ({ id, kicker, title, intro, size = "section", reveal = true, className = "" }: Props) => {
  const ref = useReveal<HTMLElement>(undefined, reveal);

  const sizeClass = size === "case" ? styles.case : "";

  return (
    <header ref={ref} className={`${styles.sectionHeading} ${sizeClass} ${className}`}>
      <p className={styles.kicker}>{kicker}</p>
      <h2 id={id} className={styles.title} tabIndex={-1}>
        {title}
      </h2>
      {intro && <p className={styles.intro}>{intro}</p>}
    </header>
  );
};

export default SectionHeading;
