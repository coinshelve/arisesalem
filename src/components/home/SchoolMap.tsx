import Link from "next/link";
import { MapFrame } from "@/components/MapFrame";
import { Words } from "@/components/Words";
import { addressLines, school } from "@/content/school";
import { external } from "@/lib/links";
import { reveal } from "@/lib/motion";

/**
 * Where the school is, for a family planning the trip: the address, when the office is open, the
 * admissions number and the school's place on Google Maps (satellite view, so the campus and
 * Perumal Malai behind it can be seen). The map loads only once it is on the screen.
 */
export function SchoolMap() {
  return (
    <section className="section on-mist" aria-labelledby="map-title">
      <div className="wrap school-map">
        <div className="school-map-text">
          <h2 id="map-title" className="title-1" {...reveal("words")}>
            <Words text="At the foot of Perumal Malai" />
          </h2>
          <address className="school-map-address" {...reveal("rise")}>
            <span className="block">{school.name}</span>
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <dl className="school-map-facts" {...reveal("rise")}>
            <div>
              <dt>Office hours</dt>
              <dd>
                {school.officeHours.days}, {school.officeHours.time}
              </dd>
            </div>
            <div>
              <dt>Admissions</dt>
              <dd>
                <a href={school.enquiries.phoneHref} className="text-link">
                  {school.enquiries.phoneDisplay}
                </a>
              </dd>
            </div>
          </dl>
          <div className="actions school-map-actions">
            <a href={school.map.directionsHref} className="btn btn-blue" {...external}>
              Directions on Google Maps
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/contact" className="link-arrow">
              All contact details
            </Link>
          </div>
        </div>

        <div className="school-map-board" {...reveal("rise")}>
          <MapFrame src={school.map.embedSrc} title="Google Maps satellite view of ARISE International School of Excellence, Kuranguchavadi, Salem" />
        </div>
      </div>
    </section>
  );
}
