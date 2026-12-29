import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Address, ContactBlocks } from "@/components/ContactBlocks";
import { MapFrame } from "@/components/MapFrame";
import { OfficeNow } from "@/components/OfficeNow";
import { addressOneLine, school } from "@/content/school";
import { pageMetadata } from "@/lib/seo";
import { loadFrame } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { reach } = await loadFrame();
  return pageMetadata({
    title: "Contact and Directions",
    description: `Contact ARISE International School of Excellence, ${addressOneLine}. Phone ${reach.phone.display}, WhatsApp, email and map.`,
    path: "/contact",
    social: "campus",
  });
}

export default async function ContactPage() {
  const { reach } = await loadFrame();
  return (
    <div className="contact-page">
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Contact", path: "/contact" }]} type="ContactPage" />
        <div className="contact-head">
          <h1 className="title-1">Contact ARISE</h1>
          <p className="contact-now">
            <OfficeNow />
            <span>
              {reach.hours.days}, {reach.hours.time}
            </span>
          </p>
        </div>
      </div>

      {/* Everything a family needs to reach the school, on the first screen: four blocks and the map */}
      <div className="contact-board">
        <ContactBlocks place="contact" />
        <div className="contact-map" id="map">
          <MapFrame src={school.map.embedSrc} title="Google Maps satellite view of ARISE International School of Excellence, Kuranguchavadi, Salem" />
        </div>
      </div>

      <section className="section wrap contact-more" aria-label="Admissions and the school office">
        <div className="contact-ask">
          <h2 className="title-3">New to ARISE?</h2>
          <div className="doors">
            <Link href="/admissions/enquiry" className="door door-main">
              Send an enquiry
            </Link>
            <Link href="/admissions/schedule-visit" className="door">
              Schedule a visit
            </Link>
          </div>
        </div>
        <div className="contact-office">
          <h2 className="title-3">Child already at ARISE?</h2>
          <p>Call the school office on any of these numbers.</p>
          <ul>
            {reach.office.phones.map((phone) => (
              <li key={phone.href}>
                <a href={phone.href}>{phone.display}</a>
              </li>
            ))}
          </ul>
          <p>
            Write to{" "}
            <a href={`mailto:${reach.office.email}`} className="text-link">
              <Address value={reach.office.email} />
            </a>
            . Looking for work?{" "}
            <Link href="/careers" className="text-link">
              Careers at ARISE
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
