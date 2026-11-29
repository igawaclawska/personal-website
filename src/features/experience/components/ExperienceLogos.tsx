import { useId } from "react";
import { experience } from "../data/experience";
import ExperienceCard from "./ExperienceCard";
import styles from "./ExperienceLogos.module.css";

type Props = {
  /** Lets a mouse drag and fling the cards. */
  playful?: boolean;
};

const ExperienceLogos = ({ playful = true }: Props) => {
  const headingId = useId();

  return (
    <section className={`container ${styles.section}`} aria-labelledby={headingId}>
      <div className={styles.glow} aria-hidden="true">
        <span className={styles.peach} />
        <span className={styles.mint} />
        <span className={styles.sun} />
      </div>
      <h2 id={headingId} className={styles.heading}>
        <span>Worked, studied and spoke at</span>
      </h2>
      {/* role="list": Safari drops list semantics from a list without bullets. */}
      <ul className={styles.grid} role="list">
        {experience.map(({ organisation, role }) => (
          <ExperienceCard key={organisation} organisation={organisation} role={role} playful={playful} />
        ))}
      </ul>
    </section>
  );
};

export default ExperienceLogos;
