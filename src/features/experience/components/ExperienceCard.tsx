import type { Experience } from "../types";
import styles from "./ExperienceCard.module.css";

type Props = Experience;

// Plain text, not a link or a button.
const ExperienceCard = ({ organisation, role }: Props) => {
  return (
    <li className={styles.card}>
      <span className={styles.organisation}>{organisation}</span>
      {/* Screen readers say "Awaze, Software Engineer" instead of running the two together. */}
      <span className="sr-only">, </span>
      <span className={styles.role}>{role}</span>
    </li>
  );
};

export default ExperienceCard;
