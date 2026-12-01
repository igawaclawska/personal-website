import { useId } from "react";
import Glow from "../../../shared/components/Glow";
import { experience } from "../data/experience";
import ExperienceCard from "./ExperienceCard";
import styles from "./ExperienceLogos.module.css";

const ExperienceLogos = () => {
  const headingId = useId();

  return (
    <section className={`container ${styles.section}`} aria-labelledby={headingId}>
      <Glow className={styles.glow} peach={styles.peach} mint={styles.mint} sun={styles.sun} />
      <h2 id={headingId} className={styles.heading}>
        <span>Worked, studied and spoke at</span>
      </h2>
      {/* role="list": Safari drops list semantics from a list without bullets. */}
      <ul className={styles.grid} role="list">
        {experience.map(({ organisation, role }) => (
          <ExperienceCard key={organisation} organisation={organisation} role={role} />
        ))}
      </ul>
    </section>
  );
};

export default ExperienceLogos;
