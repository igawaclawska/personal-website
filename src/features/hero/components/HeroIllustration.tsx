import { useEffect, useRef, useState } from "react";
import poster from "../../../assets/hero-illustration.webp";
import { useMediaQuery } from "../../../shared/hooks/useMediaQuery";
import type { HeroScene } from "./heroScene";
import styles from "./HeroIllustration.module.css";

// navigator.connection is not in every browser, nor in TypeScript's DOM types.
const savesData = () => {
  const connection: { saveData?: boolean } | undefined = Reflect.get(navigator, "connection");
  return connection?.saveData ?? false;
};

const hasWebGL2 = () => {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
};

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * The glass keycaps beside the hero text, from 1001px only. A poster shows first; three.js loads in its own chunk,
 * unless the visitor prefers reduced motion, saves data or has no WebGL 2, and its canvas fades in over the poster.
 */
const HeroIllustration = () => {
  const wide = useMediaQuery("(min-width: 1001px)");
  const columnRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [posterShown, setPosterShown] = useState(true);

  useEffect(() => {
    const column = columnRef.current;
    const stage = stageRef.current;
    if (!wide || !column || !stage || prefersReducedMotion() || savesData() || !hasWebGL2()) return;

    let cancelled = false;
    let scene: HeroScene | undefined;
    import("./heroScene")
      .then(({ createHeroScene }) => {
        if (!cancelled) scene = createHeroScene({ stage, column, onFirstFrame: () => setLive(true) });
      })
      .catch(() => {
        // The chunk failed to load or WebGL failed to start: the poster stays.
      });
    return () => {
      cancelled = true;
      scene?.dispose();
      setLive(false);
      setPosterShown(true);
    };
  }, [wide]);

  if (!wide) return null;
  return (
    <div ref={columnRef} className={styles.column} aria-hidden="true">
      <div
        ref={stageRef}
        className={styles.stage}
        data-live={live}
        onTransitionEnd={() => setPosterShown(false)}
      >
        {posterShown && <img className={styles.poster} src={poster} alt="" />}
      </div>
    </div>
  );
};

export default HeroIllustration;
