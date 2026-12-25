import { useCallback, useEffect, useRef, useState } from "react";

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const savesData = () => {
  const connection: { saveData?: boolean } | undefined = Reflect.get(navigator, "connection");
  return connection?.saveData ?? false;
};

export function useDemoVideo(src: string | undefined) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const startedByHoverRef = useRef(false);

  const load = useCallback(() => {
    const video = videoRef.current;
    if (video && src && !video.getAttribute("src")) video.src = src;
    return video;
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => {
      startedByHoverRef.current = false;
      setPlaying(false);
    };
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    const observers: IntersectionObserver[] = [];
    if (typeof IntersectionObserver !== "undefined") {
      const near = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          load();
          near.disconnect();
        },
        { root: document, rootMargin: "100% 0px" }
      );
      const onScreen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) video.pause();
        },
        { root: document }
      );
      near.observe(video);
      onScreen.observe(video);
      observers.push(near, onScreen);
    }

    return () => {
      for (const observer of observers) observer.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.pause();
    };
  }, [src, load]);

  const play = useCallback(() => {
    load()?.play().catch(() => {});
  }, [load]);

  const pause = useCallback(() => videoRef.current?.pause(), []);

  const hoverStart = useCallback(() => {
    if (!src || prefersReducedMotion() || savesData() || !videoRef.current?.paused) return;
    startedByHoverRef.current = true;
    play();
  }, [src, play]);

  const hoverEnd = useCallback(() => {
    if (startedByHoverRef.current) pause();
  }, [pause]);

  return { videoRef, playing, play, pause, hoverStart, hoverEnd };
}
