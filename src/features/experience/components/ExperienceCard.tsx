import type { Experience } from "../types";
import styles from "./ExperienceCard.module.css";

type Props = Experience;

const ExperienceCard = ({ organisation, role }: Props) => {
  return (
    <li className={styles.card}>
      <span className={styles.organisation}>{organisation}</span>
      <span className="sr-only">, </span>
      <span className={styles.role}>{role}</span>
    </li>
  );
};

export default ExperienceCard;
