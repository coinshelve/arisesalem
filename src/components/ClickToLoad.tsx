"use client";

import { useState } from "react";
import { newTabFor } from "@/lib/links";

type ClickToLoadProps = {
  /** Address of the third-party frame. Nothing is requested until the button is pressed. */
  src: string;
  title: string;
  action: string;
  fallbackHref: string;
  fallbackLabel: string;
  note: string;
};

export function ClickToLoad({ src, title, action, fallbackHref, fallbackLabel, note }: ClickToLoadProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="embed on-dark">
      {loaded ? (
        <iframe
          src={src}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className="embed-cover">
          <p className="title-3 font-serif">{title}</p>
          <p className="small">{note}</p>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => setLoaded(true)}>
              {action}
            </button>
            <a href={fallbackHref} className="btn btn-line" {...newTabFor(fallbackHref)}>
              {fallbackLabel}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
