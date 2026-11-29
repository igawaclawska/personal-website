import { useId } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import { useRevealOnce } from "../../../shared/hooks/useRevealOnce";
import { skillGroups } from "../data/skills";
import styles from "./SkillsSection.module.css";

// The tags are plain labels for now: nothing here is focusable or clickable.
const SkillsSection = () => {
  const sectionRef = useRevealOnce<HTMLElement>();
  const headingId = useId();

  return (
    <section id="skills" ref={sectionRef} className={`container ${styles.section}`} aria-labelledby={headingId}>
      <div className={styles.intro}>
        <SectionHeading id={headingId} kicker="Skills" title="What I work with" className={styles.heading} />
      </div>
      <dl className={styles.groups}>
        {skillGroups.map((group) => (
          <div key={group.name} className={styles.group}>
            <dt className={styles.groupName}>{group.name}</dt>
            <dd className={styles.tagsCell}>
              {/* role="list": Safari drops list semantics from a list without bullets. */}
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
