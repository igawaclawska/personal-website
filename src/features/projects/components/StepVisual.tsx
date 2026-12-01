import type { MouseEvent } from "react";
import { isPlainClick, scrollToSection } from "../../../shared/utils/scrollToSection";
import type { StepVisual as StepVisualData } from "../types";
import styles from "./StepVisual.module.css";

type Props = {
  visual: StepVisualData;
  /** The id of the section the jump card scrolls to. */
  redesignId: string;
};

const StepVisual = ({ visual, redesignId }: Props) => {
  const jump = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(redesignId);
    if (!target || !isPlainClick(event)) return;
    event.preventDefault();
    scrollToSection(target);
  };

  if (visual.kind === "diagram") {
    return (
      <figure className={styles.diagram}>
        <div className={`${styles.node} ${styles.source}`}>
          <code>{visual.source}</code>
          <span className={styles.sourceNote}>{visual.sourceNote}</span>
        </div>
        <span className={styles.arrow} aria-hidden="true" />
        <ul className={styles.row} role="list" aria-label="Custom hooks">
          {visual.hooks.map((hook) => (
            <li key={hook} className={styles.node}>
              <code>{hook}</code>
            </li>
          ))}
        </ul>
        <span className={styles.arrow} aria-hidden="true" />
        <ul className={styles.row} role="list" aria-label="Screens">
          {visual.screens.map((screen) => (
            <li key={screen} className={`${styles.node} ${styles.screen}`}>
              {screen}
            </li>
          ))}
        </ul>
        <figcaption className={styles.caption}>{visual.caption}</figcaption>
      </figure>
    );
  }

  if (visual.kind === "flow") {
    return (
      <div className={styles.flow}>
        {(["before", "after"] as const).map((tone) => (
          <div key={tone}>
            <p className={styles.tag} data-tone={tone}>
              {tone === "before" ? "Before" : "After"}
            </p>
            <ol className={styles.flowList}>
              {visual[tone].map((step, index) => (
                <li key={step.text} className={styles.flowStep} data-slow={step.slow || undefined}>
                  <span className={styles.flowNumber} aria-hidden="true">
                    {index + 1}
                  </span>
                  {step.text}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    );
  }

  return (
    <a className={styles.jump} href={`#${redesignId}`} onClick={jump}>
      {visual.label}
    </a>
  );
};

export default StepVisual;
