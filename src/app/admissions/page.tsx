import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClassFinder } from "@/components/ClassFinder";
import { DayBar } from "@/components/DayBar";
import { DocumentChecklist } from "@/components/DocumentChecklist";
import { DocumentList } from "@/components/DocumentList";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { Words } from "@/components/Words";
import {
  admissionDocuments,
  admissionSteps,
  ageRules,
  feePayment,
  firstDay,
  handbookNote,
  principalAppointments,
} from "@/content/admissions";
import { academicDocuments } from "@/content/disclosure";
import { addressOneLine, school, whatsappLink } from "@/content/school";
import { dispersal } from "@/content/schoolDay";
import { admissionYear } from "@/lib/classes";
import { todayInIndia } from "@/lib/enquiry";
import { external } from "@/lib/links";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Admissions: How to Apply, Ages and Fees",
  description:
    "How to apply to ARISE International School of Excellence, Salem: admission steps, age of entry, documents, fee payment, school hours and parents' questions.",
  path: "/admissions",
  social: "admissions",
});

const feeStructure = academicDocuments.filter((doc) => doc.ref === "C1");

/** What a parent can do at each step, shown under the step itself. */
const stepActions: Record<string, ReactNode> = {
  Enquire: (
    <>
      <Link href="/admissions/enquiry" className="link-arrow">
        Send an enquiry
      </Link>
      <a href={school.enquiries.phoneHref} className="link-arrow">
        Call {school.enquiries.phoneDisplay}
      </a>
      <a href={whatsappLink()} className="link-arrow" {...external}>
        WhatsApp<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </>
  ),
  "Visit the campus": (
    <Link href="/admissions/schedule-visit" className="link-arrow">
      Schedule a visit
    </Link>
  ),
  Documents: (
    <a href="#documents" className="link-arrow">
      Tick off the documents
    </a>
  ),
};

const dayKey = [
  { kind: "assembly", label: "Arrival and assembly" },
  { kind: "period", label: "Periods" },
  { kind: "break", label: "Breaks and lunch" },
  { kind: "home", label: "Home time" },
  { kind: "evening", label: "Senior secondary special classes" },
];

export default function AdmissionsPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Admissions", path: "/admissions" }]} />
      </div>

      {/* Calm: words first, one photograph, no competing calls. */}
      <header className="wrap open-side section-tight">
        <div className="open-lead">
          <h1 className="title-1" {...reveal("words")}>
            <Words text="Admissions" />
          </h1>
          <p className="lead">
            Places from Pre KG to Grade 12. Work out your child&apos;s class, follow the steps from enquiry to the first
            day, and tick off the documents as you gather them.
          </p>
          <div className="actions mt-2">
            <Link href="/admissions/enquiry" className="btn btn-primary">
              Send an enquiry
            </Link>
            <Link href="/admissions/schedule-visit" className="btn btn-line">
              Schedule a visit
            </Link>
          </div>
        </div>
        <Photo image={picture("early-years-teacher-and-children")} sizes="(min-width: 64rem) 55vw, 100vw" className="ratio-3x2" priority />
      </header>

      <section className="section-tight on-white" aria-labelledby="class-title" id="find-class">
        <div className="wrap">
          <h2 id="class-title" className="sr-only">
            Which class
          </h2>
          <ClassFinder startYear={admissionYear(todayInIndia())} />
          <dl className="age-rules">
            {ageRules.map((rule) => (
              <div key={rule.grade}>
                <dt>{rule.grade}</dt>
                <dd>{rule.age}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="steps-title">
        <div className="wrap steps-layout">
          <div className="steps-intro">
            <h2 id="steps-title" className="title-1" {...reveal("words")}>
              <Words text="How admission works" />
            </h2>
            <p className="lead mt-5">Six steps, from the first question to the first morning at school.</p>
          </div>
          <ol className="steps" {...reveal("stagger")}>
            {[...admissionSteps, { title: firstDay.title, text: firstDay.short, short: firstDay.short }].map(
              (step, index) => (
                <li key={step.title} className="step" style={{ "--i": index } as CSSProperties}>
                  <span className="step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-text">{step.text}</p>
                  {step.title === "Visit the campus" && (
                    <dl className="appointments" aria-label="Days to meet the principal">
                      {principalAppointments.map((slot) => (
                        <div key={slot.day}>
                          <dt>{slot.day}</dt>
                          <dd>{slot.classes}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {stepActions[step.title] && <p className="step-actions">{stepActions[step.title]}</p>}
                </li>
              ),
            )}
          </ol>
        </div>
      </section>

      <section className="section on-white" id="documents" aria-labelledby="documents-title">
        <div className="wrap head-split items-start">
          <div>
            <h2 id="documents-title" className="title-1" {...reveal("words")}>
              <Words text="Documents to bring" />
            </h2>
            <p className="lead mt-5">
              Admission to a higher class also needs the transfer certificate from the previous school.
            </p>
          </div>
          <DocumentChecklist items={admissionDocuments} />
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="fees-title">
        <div className="wrap columns">
          <h2 id="fees-title" className="title-2">
            Fees
          </h2>
          <div>
            <p className="lead">{feePayment.terms}</p>
            <p className="mt-4 max-w-[36em]">{feePayment.methods}</p>
            <div className="mt-8">
              <DocumentList documents={feeStructure} />
            </div>
          </div>
        </div>
      </section>

      <section className="section on-dark" aria-labelledby="day-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="day-title" className="title-1" {...reveal("words")}>
              <Words text="The school day" />
            </h2>
            <p className="lead">
              Monday to Saturday, 8.40 am to 3.30 pm, with assembly at 8.50 am. Kindergarten goes home first, at 3.15 pm.
            </p>
          </div>
          <DayBar showHours className="admissions-daybar" />
          <ul className="day-key">
            {dayKey.map((item) => (
              <li key={item.kind} data-kind={item.kind}>
                {item.label}
              </li>
            ))}
          </ul>
          <dl className="dispersal">
            {dispersal.map((item) => (
              <div key={item.who}>
                <dt>{item.who}</dt>
                <dd>{item.time}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8">
            <Link href="/#school-day" className="link-arrow">
              Follow a school day, hour by hour
            </Link>
          </p>
        </div>
      </section>

      <section className="section on-white" aria-labelledby="questions-title">
        <div className="wrap">
          <h2 id="questions-title" className="title-2">
            Questions parents ask
          </h2>
          <div className="mt-10 grid gap-x-20 gap-y-10 md:grid-cols-2">
            <div>
              <h3 className="title-3">Which classes can my child join?</h3>
              <p className="mt-2">
                Pre KG, LKG, UKG and Grades 1 to 12. A place in a higher class depends on an entrance test and on a seat
                being free.
              </p>
            </div>
            <div>
              <h3 className="title-3">Which board does the school follow?</h3>
              <p className="mt-2">
                CBSE. Affiliation number {school.affiliationNumber}, to senior secondary level from 1 April 2024 to 31
                March 2029. The letter is in the{" "}
                <Link href="/resources/mandatory-public-disclosure#documents" className="text-link">
                  public disclosure
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="title-3">What does 3S mean?</h3>
              <p className="mt-2">
                Studies, Skills and Sports. Academic work, practical ability and physical activity each count as part of
                school.{" "}
                <Link href="/about/educational-approach" className="text-link">
                  How the 3S framework works
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="title-3">How do I enquire?</h3>
              <p className="mt-2">
                Use the{" "}
                <Link href="/admissions/enquiry" className="text-link">
                  enquiry form
                </Link>
                , call{" "}
                <a href={school.enquiries.phoneHref} className="text-link">
                  {school.enquiries.phoneDisplay}
                </a>
                , or message the same number on{" "}
                <a href={whatsappLink()} className="text-link" {...external}>
                  WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                </a>
                .
              </p>
            </div>
            <div>
              <h3 className="title-3">Where is the school?</h3>
              <p className="mt-2">
                {addressOneLine}.{" "}
                <a href={school.map.directionsHref} className="text-link" {...external}>
                  Directions on Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
                .
              </p>
            </div>
            <div>
              <h3 className="title-3">Is there school transport?</h3>
              <p className="mt-2">
                Yes, in GPS enabled vehicles. Ask the office whether a route serves your area before you apply.
              </p>
            </div>
          </div>
          <p className="small mt-14 max-w-[44em] text-muted">{handbookNote}</p>
        </div>
      </section>

      <VisitBand
        photo="sports-torch-handover"
        secondary={{ href: "/admissions/enquiry", label: "Send an enquiry" }}
      />
    </>
  );
}
