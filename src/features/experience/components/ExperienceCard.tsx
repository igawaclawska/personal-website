import { useFlingDrag } from "../../../shared/hooks/useFlingDrag";
import type { Experience } from "../types";
import styles from "./ExperienceCard.module.css";

type Props = Experience & {
  playful: boolean;
};

// Plain text, not a link or a button. With `playful`, a mouse can drag and fling it as a hidden surprise.
const ExperienceCard = ({ organisation, role, playful }: Props) => {
  const { ref, onPointerDown } = useFlingDrag<HTMLLIElement>(playful);

  return (
    <li ref={ref} className={styles.card} onPointerDown={onPointerDown}>
      <span className={styles.organisation}>{organisation}</span>
      {/* Screen readers say "Awaze, Software Engineer" instead of running the two together. */}
      <span className="sr-only">, </span>
      <span className={styles.role}>{role}</span>
    </li>
  );
};

export default ExperienceCard;
