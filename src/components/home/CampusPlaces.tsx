import { Photo } from "@/components/Photo";
import type { Picture } from "@/lib/media";
import { reveal } from "@/lib/motion";

export type Place = { key: string; name: string; text: string; image: Picture };

/** Places on campus as one wall of photographs, the name of each on a solid plate: the first one large, the rest beside it. */
export function CampusPlaces({ places }: { places: Place[] }) {
  return (
    <ul className="places" {...reveal("stagger")}>
      {places.map((place, index) => (
        <li key={place.key} className="place">
          <Photo
            image={place.image}
            sizes={index === 0 ? "(min-width: 64rem) 50vw, 100vw" : "(min-width: 64rem) 25vw, 50vw"}
            reveal={false}
          />
          <div className="place-plate">
            <h3>{place.name}</h3>
            <p>{place.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
