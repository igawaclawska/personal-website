import { useId } from "react";
import SectionHeading from "../../../shared/components/SectionHeading";
import styles from "./AboutSection.module.css";

const AboutSection = () => {
  const headingId = useId();

  return (
    <section id="about" className={styles.section} aria-labelledby={headingId}>
      <div className="container">
        <SectionHeading
          id={headingId}
          kicker="What I bring"
          title={
            <>
              <span className={styles.sentence}>Think it through.</span>{" "}
              <span className={styles.sentence}>Build it.</span>{" "}
              <span className={styles.sentence}>Get it to users.</span>
            </>
          }
          intro="I care about how the whole product works and own my code end to end. I plan before I build, then review and test every change, whether I wrote it or an AI agent helped. I'm currently going deeper into the backend with Python and FastAPI."
          className={styles.heading}
        />
      </div>
    </section>
  );
};

export default AboutSection;
