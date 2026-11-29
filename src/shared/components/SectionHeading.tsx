import styles from "./SectionHeading.module.css";

type Props = {
  /** The section's aria-labelledby points here. */
  id: string;
  kicker: string;
  title: string;
  intro?: string;
};

// The kicker is a paragraph, not a heading, so the outline stays h1 → section h2 → card h3.
// tabIndex -1: the navbar focuses a section's h2 after scrolling to it.
const SectionHeading = ({ id, kicker, title, intro }: Props) => (
  <header className={styles.sectionHeading}>
    <p className={styles.kicker}>{kicker}</p>
    <h2 id={id} className={styles.title} tabIndex={-1}>
      {title}
    </h2>
    {intro && <p className={styles.intro}>{intro}</p>}
  </header>
);

export default SectionHeading;
