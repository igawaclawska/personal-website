import { useReveal } from "../../../shared/hooks/useReveal";
import type { CaseStudyStep as Step } from "../types";
import StepVisual from "./StepVisual";
import styles from "./CaseStudyStep.module.css";

type Props = {
  step: Step;
  /** "01", "02"… */
  number: string;
  /** Visual on the left and text on the right on wide screens. */
  flipped: boolean;
  redesignId: string;
};

const CaseStudyStep = ({ step, number, flipped, redesignId }: Props) => {
  const textRef = useReveal<HTMLDivElement>();

  return (
    <li className={styles.step} data-flipped={flipped || undefined}>
      <div ref={textRef} className={styles.text}>
        <p className={styles.number}>{number}</p>
        <h3 className={styles.title}>{step.title}</h3>
        <p className={styles.body}>{step.text}</p>
      </div>
      <div className={styles.visual}>
        <StepVisual visual={step.visual} redesignId={redesignId} />
      </div>
    </li>
  );
};

export default CaseStudyStep;
