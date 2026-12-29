import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DocumentList } from "@/components/DocumentList";
import { SiteLink } from "@/components/SiteLink";
import { handbookNote, principalAppointments, schoolDay } from "@/content/admissions";
import { academicDocuments } from "@/content/disclosure";
import { school } from "@/content/school";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Parent and Student Resources",
  description:
    "For ARISE parents and students: login help, fee structure, academic calendar, school hours, attendance, uniform, meeting the Principal and transfer certificates.",
  path: "/resources",
});

const documents = academicDocuments.filter((doc) => doc.ref === "C1" || doc.ref === "C2");

const portals = [
  { label: "Parent login", href: school.portals.parent },
  { label: "Student login", href: school.portals.student },
];

export default function ResourcesPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Resources", path: "/resources" }]} type="CollectionPage" />
      </div>

      <header className="wrap section-tight">
        <h1 className="title-1">For parents and students</h1>
        <p className="lead mt-4">The documents and day-to-day rules families look up most.</p>
        <p className="mt-6">
          <Link href="/resources/mandatory-public-disclosure" className="link-arrow">
            Mandatory Public Disclosure
          </Link>
        </p>
      </header>

      <section id="portals" className="section-tight on-white" aria-labelledby="portals-title">
        <div className="wrap columns">
          <h2 id="portals-title" className="title-2">
            Parent and student login
          </h2>
          <div>
            {portals.some((portal) => portal.href) ? (
              <div className="actions">
                {portals.map(
                  (portal) =>
                    portal.href && (
                      <SiteLink key={portal.label} href={portal.href} className="btn btn-blue">
                        {portal.label}
                      </SiteLink>
                    ),
                )}
              </div>
            ) : (
              <>
                <p className="max-w-[36em]">
                  There is no online login linked from this website yet. Ask the school office how to get access to your
                  child&apos;s records.
                </p>
                <p className="mt-4">
                  <a href={school.office.phones[0].href} className="link-arrow">
                    Call the office on {school.office.phones[0].display}
                  </a>
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="documents" className="section wrap columns" aria-labelledby="documents-title">
        <div>
          <h2 id="documents-title" className="title-2">
            Fees and calendar
          </h2>
          <p className="lead mt-4">The calendar document also carries the school handbook.</p>
        </div>
        <div>
          <DocumentList documents={documents} />
          <p className="mt-6">
            <Link href="/school-day#calendar" className="link-arrow">
              The school calendar, month by month
            </Link>
          </p>
        </div>
      </section>

      <section id="school-day" className="section on-mist" aria-labelledby="day-title">
        <div className="wrap columns">
          <h2 id="day-title" className="title-2">
            The school day
          </h2>
          <dl className="index-list">
            {schoolDay.map((item) => (
              <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-x-6">
                <dt className="text-muted">{item.label}</dt>
                <dd className="font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="rules" className="section wrap columns" aria-labelledby="rules-title">
        <h2 id="rules-title" className="title-2">
          What to know
        </h2>
        <dl className="index-list">
          <div>
            <dt className="title-3 font-serif">Attendance and leave</dt>
            <dd className="mt-1">
              At least 85% attendance is required for promotion. Send a written leave application to the class teacher;
              medical leave needs to be supported.
            </dd>
          </div>
          <div>
            <dt className="title-3 font-serif">Uniform</dt>
            <dd className="mt-1">
              Full uniform with identity card on campus. Sports uniform on Wednesdays and Saturdays, regular uniform on
              other days.
            </dd>
          </div>
          <div>
            <dt className="title-3 font-serif">Language and devices</dt>
            <dd className="mt-1">
              Students speak English on campus. Mobile phones and electronic devices are not allowed in school.
            </dd>
          </div>
          <div>
            <dt className="title-3 font-serif">Messages from school</dt>
            <dd className="mt-1">
              The school sends regular updates by WhatsApp. Keep your phone number and email address up to date with the
              office.
            </dd>
          </div>
          <div>
            <dt className="title-3 font-serif">Transfer certificate</dt>
            <dd className="mt-1">
              Ask the Principal in writing before 31 March, and submit the application form at the office at least two
              weeks ahead. All dues must be cleared before it is issued.
            </dd>
          </div>
        </dl>
      </section>

      <section id="principal" className="section on-white" aria-labelledby="principal-title">
        <div className="wrap columns">
          <div>
            <h2 id="principal-title" className="title-2">
              Meeting the Principal
            </h2>
            <p className="lead mt-4">By appointment, 3.30 pm to 4.30 pm.</p>
          </div>
          <div>
            <div className="table-scroll">
              <table className="table">
                <caption className="sr-only">Days for meeting the Principal</caption>
                <thead>
                  <tr>
                    <th scope="col">Day</th>
                    <th scope="col">For parents of</th>
                  </tr>
                </thead>
                <tbody>
                  {principalAppointments.map((row) => (
                    <tr key={row.day}>
                      <th scope="row">{row.day}</th>
                      <td>{row.classes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small mt-6 max-w-[44em] text-muted">{handbookNote}</p>
          </div>
        </div>
      </section>
    </>
  );
}
