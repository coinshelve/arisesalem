"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The school's Google map, loaded once its frame is on the screen. The browser's own lazy loading
 * starts a frame more than a screen ahead, which would contact Google as soon as a short page
 * opens; this waits for the frame itself. Without JavaScript the frame loads lazily instead.
 */
export function MapFrame({ src, title }: { src: string; title: string }) {
  const holder = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = holder.current;
    if (!element || shown) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [shown]);

  const frame = (
    <iframe src={src} title={title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
  );
  return (
    <div ref={holder} className="map-frame">
      {shown ? frame : <noscript>{frame}</noscript>}
    </div>
  );
}
