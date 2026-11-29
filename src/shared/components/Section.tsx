import { ReactNode } from "react";
import styles from "./Section.module.css";

type Props = {
  id?: string;
  children: ReactNode | ReactNode[];
};

const Section = ({ id, children }: Props) => {
  return (
    <section id={id} className={styles.section}>
      <div className={`container ${styles.content}`}>{children}</div>
    </section>
  );
};

export default Section;
