"use client";

import { useEffect, useRef } from "react";

/**
 * A short silent clip that loops on the /films front page. It has no autoPlay
 * attribute on purpose: playback starts from an effect, so visitors who asked
 * their system for reduced motion get the still poster instead of a moving one.
 */
export default function FilmLoop({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reduced.matches) video.pause();
      // A browser may still refuse to start a video (data saver, low power); the poster stays up
      else video.play().catch(() => {});
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => reduced.removeEventListener("change", sync);
  }, []);

  return (
    // Decorative: the same films are named and linked in the wall below
    <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden tabIndex={-1} className={className} />
  );
}
