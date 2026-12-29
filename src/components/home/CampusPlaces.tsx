import { Photo } from "@/components/Photo";
import type { Picture } from "@/lib/media";

export type Place = { key: string; name: string; text: string; image: Picture };

/** Places on campus, each with its photograph and what it is for: the first one large, the rest beside it. */
export function CampusPlaces({ places }: { places: Place[] }) {
  return (
    <ul className="places">
      {places.map((place, index) => (
        <li key={place.key} className="place">
          <Photo
            image={place.image}
            sizes={index === 0 ? "(min-width: 64rem) 50vw, 100vw" : "(min-width: 64rem) 25vw, 50vw"}
            className="ratio-3x2"
          />
          <h3 className="place-title title-3">{place.name}</h3>
          <p>{place.text}</p>
        </li>
      ))}
    </ul>
  );
}
