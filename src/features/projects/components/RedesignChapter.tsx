import { useId } from "react";
import ZoomInIcon from "../../../shared/components/icons/ZoomInIcon";
import type { CaseStudyImage, RedesignChapter as Chapter } from "../types";
import styles from "./RedesignChapter.module.css";

type Props = {
  chapter: Chapter;
  onZoom: (image: CaseStudyImage) => void;
};

const TONE_LABEL = { before: "Before", after: "After" } as const;

// "3–4" for the desktop-only steps, counted from 1.
const desktopOnlyRange = (thumbnails: readonly { desktopOnly?: boolean }[]) => {
  const numbers = thumbnails.flatMap((thumbnail, index) => (thumbnail.desktopOnly ? [index + 1] : []));
  if (numbers.length === 0) return null;
  const first = numbers[0];
  const last = numbers[numbers.length - 1];
  return first === last ? `${first}` : `${first}–${last}`;
};

const RedesignChapter = ({ chapter, onZoom }: Props) => {
  const titleId = useId();
  const shots = (["before", "after"] as const).flatMap((tone) => {
    const image = chapter[tone];
    return image ? [{ tone, image }] : [];
  });
  const desktopOnly = chapter.steps && desktopOnlyRange(chapter.steps.after);

  return (
    <article className={styles.chapter} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h3 id={titleId} className={styles.title}>
          {chapter.title}
        </h3>
        <p className={styles.summary}>{chapter.summary}</p>
      </header>

      {shots.length > 0 && (
        <div className={styles.pair} data-single={shots.length === 1 || undefined}>
          {shots.map(({ tone, image }, index) => (
            <div key={tone} className={styles.pairItem}>
              {index > 0 && (
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              )}
              <figure className={styles.shot} data-tone={tone}>
                <img
                  className={styles.image}
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                  onClick={() => onZoom(image)}
                />
                <figcaption className={styles.tag} data-tone={tone}>
                  {TONE_LABEL[tone]}
                </figcaption>
                <button
                  type="button"
                  className={styles.zoom}
                  aria-label={`View larger: ${chapter.title}, ${TONE_LABEL[tone].toLowerCase()}`}
                  onClick={() => onZoom(image)}
                >
                  <ZoomInIcon />
                </button>
              </figure>
            </div>
          ))}
        </div>
      )}

      <table className={styles.table}>
        <caption className="sr-only">{chapter.title}: problems and changes</caption>
        <thead>
          <tr>
            <th scope="col">Problem</th>
            <th scope="col">What I changed</th>
          </tr>
        </thead>
        <tbody>
          {chapter.changes.map(({ problem, change }) => (
            <tr key={problem}>
              <td>
                <span className={styles.icon} data-kind="problem" aria-hidden="true">
                  ✕
                </span>
                <span>
                  <span className="sr-only">Problem: </span>
                  {problem}
                </span>
              </td>
              <td className={styles.change}>
                <span className={styles.icon} data-kind="change" aria-hidden="true">
                  ✓
                </span>
                <span>
                  <span className="sr-only">Change: </span>
                  {change}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {chapter.note && <p className={styles.note}>{chapter.note}</p>}

      {chapter.steps && (
        <div className={styles.strip}>
          <p className={styles.stripLabel}>All steps</p>
          {(["before", "after"] as const).map((tone) => (
            <div key={tone} className={styles.stripRow}>
              <span className={styles.tag} data-tone={tone}>
                {TONE_LABEL[tone]}
              </span>
              <ol className={styles.thumbs} aria-label={`${TONE_LABEL[tone]}: all steps`}>
                {chapter.steps?.[tone].map((thumbnail, index) => (
                  <li key={thumbnail.src} className={styles.thumb} data-tone={tone} data-desktop-only={thumbnail.desktopOnly || undefined}>
                    <button type="button" className={styles.thumbButton} onClick={() => onZoom(thumbnail)}>
                      <span className="sr-only">View larger: </span>
                      <img src={thumbnail.src} alt={thumbnail.alt} loading="lazy" decoding="async" />
                    </button>
                    <span className={styles.thumbNumber} aria-hidden="true">
                      {index + 1}
                    </span>
                  </li>
                ))}
              </ol>
              {tone === "after" && desktopOnly && <span className={styles.chip}>{desktopOnly} desktop only</span>}
            </div>
          ))}
        </div>
      )}
    </article>
  );
};

export default RedesignChapter;
