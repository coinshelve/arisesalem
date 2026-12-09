import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MapFrame } from "@/components/MapFrame";
import { Photo } from "@/components/Photo";
import { SocialLinks } from "@/components/SocialLinks";
import { addressLines, school, whatsappLink } from "@/content/school";
import { external } from "@/lib/links";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact and Directions",
  description:
    "Contact ARISE International School of Excellence, Perumal Malai Adivaram Road, Kuranguchavadi, Salem 636004. Phone +91 91500 97980, WhatsApp, email and map.",
  path: "/contact",
  social: "campus",
});

export default function ContactPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Contact", path: "/contact" }]} type="ContactPage" />
      </div>

      <div className="wrap section-tight grid gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-24">
        <div>
          <h1 className="title-1">Contact ARISE</h1>
          <p className="lead mt-4">
            The office is open {school.officeHours.days}, {school.officeHours.time}.
          </p>

          <section aria-labelledby="admissions-title" className="mt-10">
            <h2 id="admissions-title" className="title-3">
              Admission enquiries
            </h2>
            <ul className="index-list mt-4">
              <li className="flex flex-wrap justify-between gap-x-6">
                <span className="text-muted">Call</span>
                <a href={school.enquiries.phoneHref} className="text-link font-semibold">
                  {school.enquiries.phoneDisplay}
                </a>
              </li>
              <li className="flex flex-wrap justify-between gap-x-6">
                <span className="text-muted">WhatsApp</span>
                <a href={whatsappLink()} className="text-link font-semibold" {...external}>
                  Message the school
                  <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
                </a>
              </li>
              <li className="flex flex-wrap justify-between gap-x-6">
                <span className="text-muted">Email</span>
                <a href={`mailto:${school.enquiries.email}`} className="text-link font-semibold break-all">
                  {school.enquiries.email}
                </a>
              </li>
            </ul>
            <div className="actions mt-6">
              <Link href="/admissions/enquiry" className="btn btn-blue">
                Send an enquiry
              </Link>
              <Link href="/admissions/schedule-visit" className="btn btn-line">
                Schedule a visit
              </Link>
            </div>
          </section>

          <section aria-labelledby="office-title" className="mt-14">
            <h2 id="office-title" className="title-3">
              School office
            </h2>
            <p className="small mt-1 text-muted">Contacts listed in the CBSE public disclosure.</p>
            <ul className="index-list mt-4">
              <li className="flex flex-wrap justify-between gap-x-6">
                <span className="text-muted">Phone</span>
                <span className="flex flex-wrap gap-x-4">
                  {school.office.phones.map((phone) => (
                    <a key={phone.href} href={phone.href} className="text-link font-semibold">
                      {phone.display}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex flex-wrap justify-between gap-x-6">
                <span className="text-muted">Email</span>
                <a href={`mailto:${school.office.email}`} className="text-link font-semibold break-all">
                  {school.office.email}
                </a>
              </li>
              <li className="flex flex-wrap justify-between gap-x-6">
                <span className="text-muted">Jobs and internships</span>
                <Link href="/careers" className="text-link font-semibold">
                  Careers at ARISE
                </Link>
              </li>
            </ul>
          </section>

          <section aria-labelledby="social-title" className="mt-14">
            <h2 id="social-title" className="title-3">
              Follow the school
            </h2>
            <SocialLinks className="mt-3" />
          </section>
        </div>

        <section aria-labelledby="address-title">
          <Photo
            image={picture("campus-building-and-play-area")}
            sizes="(min-width: 64rem) 35rem, 100vw"
            className="ratio-4x3 max-w-[35rem]"
            priority
          />
          <h2 id="address-title" className="title-3 mt-8">
            Address
          </h2>
          <address className="mt-2 not-italic">
            <strong className="block">{school.name}</strong>
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <p className="mt-4">
            <a href={school.map.directionsHref} className="link-arrow" {...external}>
              Directions on Google Maps
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          {/* Loads once it is on the screen, like the map on the home page */}
          <div className="school-map-board mt-6 max-w-[35rem]">
            <MapFrame src={school.map.embedSrc} title="Google Maps satellite view of ARISE International School of Excellence, Kuranguchavadi, Salem" />
          </div>
        </section>
      </div>
    </>
  );
}
