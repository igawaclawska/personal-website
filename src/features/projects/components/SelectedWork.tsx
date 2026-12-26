import { useId } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import type { UseProjectsResult } from "../hooks/useProjects";
import ProjectRow from "./ProjectRow";
import styles from "./SelectedWork.module.css";

type Props = {
  projects: UseProjectsResult;
};

const SelectedWork = ({ projects }: Props) => {
  const headingId = useId();

  return (
    <section id="work" className={styles.section} aria-labelledby={headingId}>
      <div className="container">
        <SectionHeading id={headingId} kicker="Selected work" title="What I've worked on lately" />
        {projects.status === "loading" && <p>Loading projects…</p>}
        {projects.status === "error" && <p>Could not load projects.</p>}
        {projects.status === "success" && (
          <div className={styles.rows}>
            {projects.data.map((project, index) => (
              <ProjectRow key={project.id} project={project} imageSide={index % 2 === 1 ? "right" : "left"} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SelectedWork;
