import { useId, useState } from "react";
import Button from "../../../shared/components/Button";
import { useReveal } from "../../../shared/hooks/useReveal";
import type { Project } from "../types";
import ProjectMedia from "./ProjectMedia";
import styles from "./ProjectRow.module.css";

// The data lists technologies by relevance; more than this crowds the card.
const MAX_TAGS = 5;

type Props = {
  project: Project;
  /** Image on the right and card on the left, for the zig-zag on wide screens. */
  flipped: boolean;
};

// The card comes before the image in the markup, so keyboard users reach the details and the link before the
// video button. The grid still shows the image first on phones.
const ProjectRow = ({ project, flipped }: Props) => {
  const rowRef = useReveal<HTMLElement>("row");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const id = useId();
  const headingId = `${id}-heading`;
  const panelId = `${id}-details`;

  return (
    <article
      ref={rowRef}
      className={styles.row}
      data-flipped={flipped || undefined}
      aria-labelledby={headingId}
    >
      <div className={styles.card}>
        <p className={styles.meta}>
          {project.role} · {project.organisation}
        </p>
        <h3 id={headingId} className={styles.title}>
          {project.name}
        </h3>
        <p className={styles.summary}>{project.summary}</p>

        {project.details.length > 0 && (
          <div className={styles.details}>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={detailsOpen}
              aria-controls={panelId}
              onClick={() => setDetailsOpen((open) => !open)}
            >
              {detailsOpen ? "Hide details" : "Show details"}
              <svg className={styles.chevron} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div id={panelId} className={styles.panel} data-open={detailsOpen} inert={!detailsOpen}>
              <div>
                <ul className={styles.detailList}>
                  {project.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* role="list": Safari drops list semantics from a list without bullets. */}
        <ul className={styles.tags} role="list" aria-label="Technologies">
          {project.technologies.slice(0, MAX_TAGS).map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>

        <div className={styles.actions}>
          {project.kind === "internal" ? (
            <>
              <Button variant="text" onDark to={`/${project.slug}`} arrow="→">
                Read the case study<span className="sr-only">: {project.name}</span>
              </Button>
              {project.liveUrl && (
                <Button variant="text" onDark href={project.liveUrl} target="_blank" rel="noopener noreferrer" arrow="↗">
                  Go to product<span className="sr-only">: {project.name} (opens in a new tab)</span>
                </Button>
              )}
            </>
          ) : (
            <Button variant="text" onDark href={project.url} target="_blank" rel="noopener noreferrer" arrow="↗">
              Go to product<span className="sr-only">: {project.name} (opens in a new tab)</span>
            </Button>
          )}
        </div>
      </div>

      <ProjectMedia project={project} flipped={flipped} className={styles.media} />
    </article>
  );
};

export default ProjectRow;
