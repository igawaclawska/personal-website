import { useDemoVideo } from "../../../shared/hooks/useDemoVideo";
import { getAssetUrl } from "../../../shared/utils/getAssetUrl";
import type { Project } from "../types";
import styles from "./ProjectMedia.module.css";

type Props = {
  project: Project;
  /** The image sits on the right, so the badge and video bar move to its right edge. */
  flipped: boolean;
  className?: string;
};

const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

const ProjectMedia = ({ project, flipped, className = "" }: Props) => {
  const { video } = project;
  const { videoRef, playing, play, pause, hoverStart, hoverEnd } = useDemoVideo(video?.src);

  const imageUrl = getAssetUrl(project.imageSrc);
  const caseStudy = project.kind === "internal";
  const live = project.kind === "external" || project.liveUrl !== undefined;

  return (
    <div
      className={`${styles.media} ${className}`}
      data-project-id={project.id}
      data-fit={project.imageFit}
      data-flipped={flipped || undefined}
      onPointerEnter={(event) => event.pointerType !== "touch" && hoverStart()}
      onPointerLeave={hoverEnd}
    >
      <div className={styles.badges}>
        {caseStudy && <span className={styles.badge}>Case study</span>}
        {live && (
          <span className={styles.badge}>
            <span className={styles.liveDot} aria-hidden="true" />
            Live
          </span>
        )}
      </div>
      {video ? (
        <>
          <video
            ref={videoRef}
            className={styles.image}
            muted
            loop
            playsInline
            preload="none"
            poster={imageUrl}
            aria-label={video.label}
          />
          <div className={styles.videoBar}>
            <button
              type="button"
              className={styles.playButton}
              aria-label={playing ? "Pause demo" : "Play demo"}
              onClick={playing ? pause : play}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 2.5v11l9-5.5z" />}
              </svg>
            </button>
            <span>Video demo</span>
            <span className={styles.duration}>{formatDuration(video.durationSeconds)}</span>
          </div>
        </>
      ) : (
        <img className={styles.image} src={imageUrl} alt={project.imageAlt} loading="lazy" decoding="async" />
      )}
    </div>
  );
};

export default ProjectMedia;
