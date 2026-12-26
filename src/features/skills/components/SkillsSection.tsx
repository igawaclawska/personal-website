import AsideSection from "../../../shared/components/AsideSection";
import { skillGroups } from "../data/skills";
import styles from "./SkillsSection.module.css";

const SkillsSection = () => {
  return (
    <AsideSection id="skills" kicker="Skills" title="What I work with">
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
    </AsideSection>
  );
};

export default SkillsSection;
