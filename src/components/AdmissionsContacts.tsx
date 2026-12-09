import { addressOneLine, school, whatsappLink } from "@/content/school";
import { external } from "@/lib/links";

/** Ways to reach the admissions office without using a form. */
export function AdmissionsContacts() {
  return (
    <dl className="index-list">
      <div>
        <dt className="small text-muted">Call</dt>
        <dd>
          <a href={school.enquiries.phoneHref} className="text-link font-semibold">
            {school.enquiries.phoneDisplay}
          </a>
        </dd>
      </div>
      <div>
        <dt className="small text-muted">WhatsApp</dt>
        <dd>
          <a href={whatsappLink()} className="text-link font-semibold" {...external}>
            Message {school.enquiries.phoneDisplay}
            <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
          </a>
        </dd>
      </div>
      <div>
        <dt className="small text-muted">Email</dt>
        <dd>
          <a href={`mailto:${school.enquiries.email}`} className="text-link font-semibold break-all">
            {school.enquiries.email}
          </a>
        </dd>
      </div>
      <div>
        <dt className="small text-muted">Office hours</dt>
        <dd>
          {school.officeHours.days}, {school.officeHours.time}
        </dd>
      </div>
      <div>
        <dt className="small text-muted">Address</dt>
        <dd>
          {addressOneLine}.{" "}
          <a href={school.map.directionsHref} className="text-link" {...external}>
            Directions
            <span className="sr-only"> (opens Google Maps in a new tab)</span>
          </a>
        </dd>
      </div>
    </dl>
  );
}
