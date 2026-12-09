"use client";

import { useState, type ReactNode } from "react";
import { Photo } from "@/components/Photo";
import type { Picture } from "@/lib/media";
import { useHydrated } from "@/lib/useHydrated";

export type Place = { key: string; name: string; text: string; image: Picture };

/** A list of places on campus. Choosing one changes the photograph beside it. */
export function CampusPlaces({ places, children }: { places: Place[]; children: ReactNode }) {
  const hydrated = useHydrated();
  const [active, setActive] = useState(places[0].key);

  return (
    <div className="places" data-enhanced={hydrated ? "" : undefined}>
      <div className="place-tabs">
        <ul className="border-t border-rule">
          {places.map((place) => (
            <li key={place.key}>
              <button
                type="button"
                className="place-tab"
                aria-pressed={active === place.key}
                aria-controls={`place-${place.key}`}
                onClick={() => setActive(place.key)}
                onMouseEnter={() => setActive(place.key)}
                onFocus={() => setActive(place.key)}
              >
                {place.name}
              </button>
              {hydrated && active === place.key && <p className="place-note">{place.text}</p>}
            </li>
          ))}
        </ul>
        <div className="mt-8">{children}</div>
      </div>

      {places.map((place) => (
        <figure
          key={place.key}
          id={`place-${place.key}`}
          className="place-panel"
          data-active={active === place.key ? "" : undefined}
        >
          <Photo image={place.image} sizes="(min-width: 64rem) 55vw, (min-width: 40rem) 50vw, 100vw" className="ratio-3x2" />
          <figcaption>
            <span className="place-title title-3 block font-serif">{place.name}</span>
            <span className="block">{place.text}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
