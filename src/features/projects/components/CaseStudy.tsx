import { useId, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import Lightbox from "yet-another-react-lightbox";
import ZoomPlugin from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import SectionHeading from "../../../shared/components/SectionHeading";
import { useReveal } from "../../../shared/hooks/useReveal";
import type { CaseStudy as CaseStudyData, CaseStudyImage } from "../types";
import CaseStudyHero from "./CaseStudyHero";
import CaseStudyStep from "./CaseStudyStep";
import RedesignChapter from "./RedesignChapter";
import styles from "./CaseStudy.module.css";

type Props = {
  caseStudy: CaseStudyData;
};

// The jump card in "What I did" links here.
const REDESIGN_ID = "redesign";

const number = (index: number) => String(index + 1).padStart(2, "0");

const CaseStudy = ({ caseStudy }: Props) => {
  const id = useId();
  const glanceRef = useReveal<HTMLDivElement>();
  const testingRef = useReveal<HTMLDivElement>();
  const moreRef = useReveal<HTMLDivElement>();
  const [zoomed, setZoomed] = useState<CaseStudyImage | null>(null);
  const { hero, glance, startingPoint, approach, redesign, testing, more } = caseStudy;

  return (
    <>
      <CaseStudyHero hero={hero} />

      <section className={styles.section} aria-labelledby={`${id}-glance`}>
        <div className="container">
          <SectionHeading id={`${id}-glance`} kicker={glance.kicker} title={glance.title} className={styles.heading} />
          <div ref={glanceRef} className={styles.glance}>
            {glance.cards.map((card, index) => (
              <div key={card.title} className={styles.card} data-highlighted={card.highlighted || undefined}>
                <p className={styles.number}>{number(index)}</p>
                <h3 className={styles.cardTitle}>{card.title}</h3>
                <p className={styles.cardText}>{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby={`${id}-start`}>
        <div className={`container ${styles.split}`}>
          <SectionHeading
            id={`${id}-start`}
            kicker={startingPoint.kicker}
            title={startingPoint.title}
            className={`${styles.heading} ${styles.splitHeading}`}
          />
          <div className={styles.prose}>
            {startingPoint.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby={`${id}-approach`}>
        <div className="container">
          <SectionHeading id={`${id}-approach`} kicker={approach.kicker} title={approach.title} className={styles.heading} />
          <ol className={styles.steps}>
            {approach.steps.map((step, index) => (
              <CaseStudyStep
                key={step.title}
                step={step}
                number={number(index)}
                flipped={index % 2 === 1}
                redesignId={REDESIGN_ID}
              />
            ))}
          </ol>
        </div>
      </section>

      <section id={REDESIGN_ID} className={styles.section} aria-labelledby={`${id}-redesign`}>
        <div className="container">
          <SectionHeading
            id={`${id}-redesign`}
            kicker={redesign.kicker}
            title={redesign.title}
            intro={redesign.intro}
            className={styles.heading}
          />
          <div className={styles.chapters}>
            {redesign.chapters.map((chapter) => (
              <RedesignChapter key={chapter.id} chapter={chapter} onZoom={setZoomed} />
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby={`${id}-testing`}>
        <div className="container">
          <SectionHeading
            id={`${id}-testing`}
            kicker={testing.kicker}
            title={testing.title}
            intro={testing.intro}
            className={styles.heading}
          />
          <div ref={testingRef} className={styles.results}>
            {testing.results.map((result) => (
              <div key={result.label} className={styles.card} data-tone={result.tone}>
                <p className={styles.resultTag} data-tone={result.tone}>
                  {result.label}
                </p>
                <h3 className={styles.resultTitle}>{result.title}</h3>
                <p className={styles.cardText}>{result.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className={`container ${styles.section}`} ref={moreRef}>
        <RouterLink className={`${styles.card} ${styles.more}`} to={more.to}>
          <span>
            <span className={styles.moreKicker}>{more.kicker}</span>
            <span className={styles.moreTitle}>{more.title}</span>
            <span className={styles.moreSubline}>{more.subline}</span>
          </span>
          <span className={styles.moreArrow} aria-hidden="true">
            →
          </span>
        </RouterLink>
      </div>

      <Lightbox
        open={zoomed !== null}
        close={() => setZoomed(null)}
        controller={{ closeOnBackdropClick: true }}
        slides={zoomed ? [{ src: zoomed.src, alt: zoomed.alt }] : []}
        plugins={[ZoomPlugin]}
        carousel={{ finite: true }}
        render={{ buttonPrev: () => null, buttonNext: () => null }}
        animation={{ fade: 400 }}
        zoom={{ zoomInMultiplier: 1.25, scrollToZoom: true }}
      />
    </>
  );
};

export default CaseStudy;
