import Link from "next/link";
import type { CSSProperties } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { sizeOf } from "@/components/DocumentList";
import { academicDocuments, encodeFile } from "@/content/disclosure";
import { principalWeek, schoolRules } from "@/content/parents";
import { newTab } from "@/lib/links";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";
import { loadFrame } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Resources for Parents",
  description:
    "For ARISE parents: the school calendar, the handbook, fee structure, days for meeting the Principal, attendance, uniform and transfer certificates.",
  path: "/resources",
});

const paper = (ref: string) => {
  const doc = academicDocuments.find((item) => item.ref === ref);
  if (!doc) throw new Error(`No document ${ref} in src/content/disclosure.ts`);
  return { href: encodeFile(doc.file), size: sizeOf(doc.file) };
};

export default async function ResourcesPage() {
  const { reach } = await loadFrame();
  const [fees, handbook] = [paper("C1"), paper("C2")];
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Resources", path: "/resources" }]} type="CollectionPage" />
      </div>

      <header className="wrap section-tight">
        <h1 className="title-1">For parents</h1>
        <ul className="slabs mt-7">
          <li data-tone="yellow">
            <Link href="/school-day#calendar">
              <span className="slab-name">School calendar</span>
              <span>Holidays, assessments and meetings, month by month</span>
            </Link>
          </li>
          <li data-tone="blue">
            <a href={handbook.href} {...newTab}>
              <span className="slab-name">Handbook</span>
              <span>
                With the year&apos;s calendar, PDF, {handbook.size}
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </li>
          <li data-tone="green">
            <a href={fees.href} {...newTab}>
              <span className="slab-name">Fee structure</span>
              <span>
                As in the public disclosure, PDF, {fees.size}
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </li>
          <li data-tone="burgundy">
            <Link href="/resources/mandatory-public-disclosure">
              <span className="slab-name">Public disclosure</span>
              <span>CBSE documents, staff and results</span>
            </Link>
          </li>
        </ul>
      </header>

      <section id="principal" className="section on-mist" aria-labelledby="principal-title">
        <div className="wrap">
          <div className="line-head">
            <h2 id="principal-title" className="title-2">
              Meet the Principal
            </h2>
            <p>
              3.30 pm to 4.30 pm, by appointment.{" "}
              <a href={reach.office.phones[0].href} className="text-link">
                Call {reach.office.phones[0].display}
              </a>
            </p>
          </div>
          <ol className="week-days" {...reveal("stagger")}>
            {principalWeek.map((row, index) => (
              <li key={row.day} data-open={row.open ? "" : undefined} style={{ "--i": index } as CSSProperties}>
                <h3>{row.day}</h3>
                <p>{row.classes}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="rules" className="section wrap" aria-labelledby="rules-title">
        <h2 id="rules-title" className="title-2">
          Rules worth knowing by heart
        </h2>
        <dl className="keys mt-7">
          {schoolRules.map((rule) => (
            <div key={rule.title}>
              <dt>{rule.title}</dt>
              <dd>
                <span className="key-figure">{rule.key}</span>
                {rule.text}
              </dd>
            </div>
          ))}
        </dl>
        <p className="keys-note">
          From the school handbook for 2025–26. The school sends its updates on WhatsApp, so keep your phone number up to date with
          the office.
        </p>
      </section>
    </>
  );
}
