import { type ReactNode, useId } from "react";
import SectionHeading from "./SectionHeading";
import styles from "./AsideSection.module.css";

type Props = {
  id: string;
  kicker: string;
  title: ReactNode;
  afterHeading?: ReactNode;
  introClassName?: string;
  children: ReactNode;
};

const AsideSection = ({ id, kicker, title, afterHeading, introClassName = "", children }: Props) => {
  const headingId = useId();

  return (
    <section id={id} className={`container ${styles.section}`} aria-labelledby={headingId}>
      <div className={`${styles.intro} ${introClassName}`}>
        <SectionHeading id={headingId} kicker={kicker} title={title} className={styles.heading} />
        {afterHeading}
      </div>
      {children}
    </section>
  );
};

export default AsideSection;
