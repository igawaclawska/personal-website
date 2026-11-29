import { useId, useState } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import { useRevealOnce } from "../../../shared/hooks/useRevealOnce";
import { timeline } from "../data/timeline";
import type { TimelineKind } from "../types";
import TimelineFilters from "./TimelineFilters";
import styles from "./ExperienceTimeline.module.css";

type FilterId = "all" | "work" | "education" | "talks";

const FILTERS: readonly { id: FilterId; label: string; kinds: readonly TimelineKind[] }[] = [
  { id: "all", label: "All", kinds: ["work", "teaching", "talk", "education"] },
  { id: "work", label: "Work and teaching", kinds: ["work", "teaching"] },
  { id: "education", label: "Education", kinds: ["education"] },
  { id: "talks", label: "Talks", kinds: ["talk"] },
];

const KIND_LABELS: Record<TimelineKind, string> = {
  work: "Work",
  teaching: "Teaching",
  talk: "Talk",
  education: "Education",
};

type Props = {
  showFilters?: boolean;
};

// The header's Experience link scrolls here and focuses the heading.
const ExperienceTimeline = ({ showFilters = true }: Props) => {
  const sectionRef = useRevealOnce<HTMLElement>();
  const headingId = useId();
  const [filter, setFilter] = useState<FilterId>("all");
  // Each filter change remounts the rows, so they fade up again; none fade on the first render.
  const [filterChanges, setFilterChanges] = useState(0);

  const kinds = FILTERS.find(({ id }) => id === filter)?.kinds ?? [];
  const entries = showFilters ? timeline.filter(({ kind }) => kinds.includes(kind)) : timeline;
  const status = filter === "all" ? "" : `${entries.length} ${entries.length === 1 ? "entry" : "entries"} shown`;

  const changeFilter = (id: FilterId) => {
    if (id === filter) return;
    setFilter(id);
    setFilterChanges((count) => count + 1);
  };

  return (
    <section id="experience" ref={sectionRef} className={`container ${styles.section}`} aria-labelledby={headingId}>
      <div className={styles.intro}>
        <SectionHeading id={headingId} kicker="Experience" title="Where I've worked" className={styles.heading} />
        {showFilters && (
          <>
            <TimelineFilters options={FILTERS} value={filter} onChange={changeFilter} />
            <p className="sr-only" role="status" aria-live="polite">
              {status}
            </p>
          </>
        )}
      </div>

      {/* role="list": Safari drops list semantics from a list without bullets. */}
      <ol key={filterChanges} className={styles.timeline} role="list" data-animate={filterChanges > 0 || undefined}>
        {entries.map((entry) => (
          <li key={`${entry.title} ${entry.dates}`} className={styles.entry}>
            <time className={styles.date} dateTime={entry.datetime}>
              {entry.dates}
            </time>
            <span className={styles.dot} data-current={entry.current || undefined} aria-hidden="true" />
            <div>
              <p className={styles.title}>
                {entry.title}
                {entry.current && <span className="sr-only"> (current)</span>}
              </p>
              <p className={styles.organisation}>{entry.organisation}</p>
            </div>
            <span className={styles.kind}>{KIND_LABELS[entry.kind]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ExperienceTimeline;
