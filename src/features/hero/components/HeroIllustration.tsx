import { useEffect, useRef, useState } from "react";
import poster from "../../../assets/hero-illustration.webp";
import { useMediaQuery } from "../../../shared/hooks/useMediaQuery";
import type { HeroScene } from "./heroScene";
import styles from "./HeroIllustration.module.css";

const savesData = () => {
  const connection: unknown = Reflect.get(navigator, "connection");
  return typeof connection === "object" && connection !== null && "saveData" in connection && connection.saveData === true;
};

const hasWebGL2 = () => {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
};

const HeroIllustration = () => {
  const wide = useMediaQuery("(min-width: 1001px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const columnRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [posterShown, setPosterShown] = useState(true);

  useEffect(() => {
    const column = columnRef.current;
    const stage = stageRef.current;
    if (!wide || !column || !stage || reducedMotion || savesData() || !hasWebGL2()) return;

    let cancelled = false;
    let scene: HeroScene | undefined;
    import("./heroScene")
      .then(({ createHeroScene }) => {
        if (!cancelled) scene = createHeroScene({ stage, column, onFirstFrame: () => setLive(true) });
      })
      .catch(() => {
      });
    return () => {
      cancelled = true;
      scene?.dispose();
      setLive(false);
      setPosterShown(true);
    };
  }, [wide, reducedMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!live || !stage) return;

    let cancelled = false;
    const animations = stage.getAnimations({ subtree: true });
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (!cancelled) setPosterShown(false);
    });
    return () => {
      cancelled = true;
    };
  }, [live]);

  if (!wide) return null;
  return (
    <div ref={columnRef} className={styles.column} aria-hidden="true">
      <div ref={stageRef} className={styles.stage} data-live={live}>
        {posterShown && <img className={styles.poster} src={poster} alt="" />}
      </div>
    </div>
  );
};

export default HeroIllustration;
