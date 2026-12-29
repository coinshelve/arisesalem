import type { CSSProperties } from "react";
import { DrawnFigure } from "@/components/DrawnFigure";
import { reveal } from "@/lib/motion";
import { uploadHref, uploadSet, type Person } from "@/lib/settings";

/**
 * The people who lead the school, each a large portrait with a name plate across its foot. The
 * names and the photographs are changed in the admin panel (The school, People). Until a
 * photograph is uploaded a plain drawn figure stands in its place, the same for everybody.
 */
export function Portraits({ people }: { people: Person[] }) {
  return (
    <ul className="portraits" data-count={people.length} {...reveal("stagger")}>
      {people.map((person, index) => (
        <li key={person.id} className="portrait" style={{ "--i": index } as CSSProperties}>
          <div className="portrait-frame">
            {person.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed when it was uploaded
              <img
                src={uploadHref(person.photo)}
                srcSet={uploadSet(person.photo)}
                sizes="(min-width: 64rem) 22vw, 50vw"
                alt={`${person.name}, ${person.role}`}
                width={person.photo.width}
                height={person.photo.height}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <DrawnFigure className="portrait-figure" />
            )}
          </div>
          <div className="portrait-plate">
            <h3>{person.name}</h3>
            <p>{person.role}</p>
          </div>
          {person.qualifications && <p className="portrait-note">{person.qualifications}</p>}
        </li>
      ))}
    </ul>
  );
}
