import { useId } from "react";
import { Link as RouterLink } from "react-router-dom";
import type { CaseStudy } from "../types";
import styles from "./CaseStudyHero.module.css";

type Props = {
  hero: CaseStudy["hero"];
};

const CaseStudyHero = ({ hero }: Props) => {
  const titleId = useId();

  return (
    <section className={styles.hero} aria-labelledby={titleId}>
      <div className={styles.glow} aria-hidden="true">
        <span className={styles.peach} />
        <span className={styles.mint} />
        <span className={styles.sun} />
      </div>
      <div className="container">
        <RouterLink className={styles.back} to={{ pathname: "/", hash: "#work" }}>
          <span aria-hidden="true">←</span> All work
        </RouterLink>
        <p className={styles.kicker}>{hero.kicker}</p>
        <h1 id={titleId} className={styles.title} tabIndex={-1}>
          {hero.title}
        </h1>
        <p className={styles.lede}>{hero.lede}</p>
        <dl className={styles.facts}>
          {hero.facts.map(({ term, value }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {/* role="list": Safari drops list semantics from a list without bullets. */}
        <ul className={styles.tags} role="list" aria-label="Technologies and methods">
          {hero.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
      <div className={styles.wide}>
        <img
          className={styles.image}
          src={hero.image.src}
          alt={hero.image.alt}
          width={2880}
          height={1500}
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </section>
  );
};

export default CaseStudyHero;
