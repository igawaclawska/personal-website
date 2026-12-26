import { type ReactNode, useId } from "react";
import SectionHeading from "./SectionHeading";
import styles from "./AsideSection.module.css";

type Props = {
  id: string;
  headingId?: string;
  kicker: string;
  title: ReactNode;
  afterHeading?: ReactNode;
  introClassName?: string;
  children: ReactNode;
};

const AsideSection = ({ id, headingId: givenHeadingId, kicker, title, afterHeading, introClassName = "", children }: Props) => {
  const generatedHeadingId = useId();
  const headingId = givenHeadingId ?? generatedHeadingId;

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
