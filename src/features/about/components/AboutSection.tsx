import { useId } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import { useHeadingScrollAnimation } from "./useHeadingScrollAnimation";
import styles from "./AboutSection.module.css";

const AboutSection = () => {
  const headingId = useId();
  const { sectionRef, stageRef, enabled } = useHeadingScrollAnimation();

  return (
    <section ref={sectionRef} id="about" className={styles.section} aria-labelledby={headingId}>
      <div className="container">
        <div ref={stageRef} className={enabled ? `${styles.stage} ${styles.enabled}` : styles.stage}>
          <div className={styles.sticky}>
            <SectionHeading
              id={headingId}
              kicker="What I bring"
              title={
                <>
                  <span className={styles.phrase}>Think it through,</span>{" "}
                  <span className={styles.phrase}>build it,</span>{" "}
                  <span className={styles.phrase}>get it to users</span>
                </>
              }
              intro="I care about how the whole product works and own my code end to end. I plan before I build, then review and test every change, whether I wrote it or an AI agent helped. I'm currently going deeper into the backend with Python and FastAPI."
              reveal={!enabled}
              className={styles.heading}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
