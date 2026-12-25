import { useId } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import { skillGroups } from "../data/skills";
import styles from "./SkillsSection.module.css";

const SkillsSection = () => {
  const headingId = useId();

  return (
    <section id="skills" className={`container ${styles.section}`} aria-labelledby={headingId}>
      <div className={styles.intro}>
        <SectionHeading id={headingId} kicker="Skills" title="What I work with" className={styles.heading} />
      </div>
      <dl className={styles.groups}>
        {skillGroups.map((group) => (
          <div key={group.name} className={styles.group}>
            <dt className={styles.groupName}>{group.name}</dt>
            <dd className={styles.tagsCell}>
              <ul className={styles.tags} role="list">
                {group.skills.map((skill) => (
                  <li key={skill.name} className={styles.tag}>
                    {skill.name}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default SkillsSection;
