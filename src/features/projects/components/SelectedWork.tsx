import { useId } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import type { UseProjectsResult } from "../hooks/useProjects";
import ProjectRow from "./ProjectRow";
import styles from "./SelectedWork.module.css";

type Props = {
  projects: UseProjectsResult;
};

// The header's Work link and the hero's See Projects button scroll here, and focus the heading.
const SelectedWork = ({ projects }: Props) => {
  const headingId = useId();

  return (
    <section id="work" className={styles.section} aria-labelledby={headingId}>
      <div className="container">
        <SectionHeading id={headingId} kicker="Selected work" title="From first sketch to shipped code" />
        {projects.status === "loading" && <p>Loading projects…</p>}
        {projects.status === "error" && <p>Could not load projects.</p>}
        {projects.status === "success" && (
          <div className={styles.rows}>
            {projects.data.map((project, index) => (
              <ProjectRow key={project.id} project={project} flipped={index % 2 === 1} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SelectedWork;
