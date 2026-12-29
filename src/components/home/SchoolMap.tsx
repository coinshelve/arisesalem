import { MapFrame } from "@/components/MapFrame";
import { Words } from "@/components/Words";
import { addressLines, school } from "@/content/school";
import { external } from "@/lib/links";
import { reveal } from "@/lib/motion";
import { loadFrame } from "@/lib/site";

/**
 * Where the school is, for a family planning the trip: the address and the hours on a solid block,
 * and the rest of the width given to the school's place on Google Maps (satellite view, so the
 * campus and Perumal Malai behind it can be seen). The map loads only once it is on the screen.
 */
export async function SchoolMap() {
  const { reach } = await loadFrame();
  return (
    <section className="school-map" aria-labelledby="map-title">
      <div className="school-map-text on-yellow">
        <h2 id="map-title" className="title-2" {...reveal("words")}>
          <Words text="At the foot of Perumal Malai" />
        </h2>
        <address className="school-map-address">
          {addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
        <p>
          Office hours: {reach.hours.days}, {reach.hours.time}
        </p>
        <a href={school.map.directionsHref} className="btn btn-blue" {...external}>
          Directions on Google Maps
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div className="school-map-board">
        <MapFrame src={school.map.embedSrc} title="Google Maps satellite view of ARISE International School of Excellence, Kuranguchavadi, Salem" />
      </div>
    </section>
  );
}
