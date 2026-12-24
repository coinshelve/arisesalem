import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { AdmissionsHero } from "@/components/admissions/AdmissionsHero";
import { CallBackForm } from "@/components/admissions/CallBackForm";
import { CampaignBoard } from "@/components/admissions/CampaignBoard";
import { ClassFinder } from "@/components/ClassFinder";
import { DayBar } from "@/components/DayBar";
import { DocumentChecklist } from "@/components/DocumentChecklist";
import { DocumentList } from "@/components/DocumentList";
import { Photo } from "@/components/Photo";
import { WhatsAppLink, WhatsAppMark } from "@/components/WhatsAppLink";
import { Words } from "@/components/Words";
import {
  admissionDocuments,
  admissionSteps,
  admissionsPhotos,
  ageRules,
  feePayment,
  firstDay,
  handbookNote,
  principalAppointments,
  weekAtArise,
} from "@/content/admissions";
import { academicDocuments, classTenResults, classTwelveResults } from "@/content/disclosure";
import { addressOneLine, school } from "@/content/school";
import { dispersal } from "@/content/schoolDay";
import { campaignView, plainDay, seatText } from "@/lib/campaign";
import { loadCampaign } from "@/lib/campaign-store";
import { admissionYear, schoolYearLabel } from "@/lib/classes";
import { canDeliver } from "@/lib/deliver";
import { todayInIndia } from "@/lib/enquiry";
import { external } from "@/lib/links";
import { picture } from "@/lib/media";
import { admissionMessage } from "@/lib/messages";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";

/**
 * Rebuilt every hour, so the dates count down and anything whose day has passed comes off the
 * page without anyone deploying. A save in the admin panel rebuilds it at once.
 */
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const year = schoolYearLabel(admissionYear(todayInIndia()));
  return pageMetadata({
    title: `Admissions ${year}: How to Apply, Ages and Fees`,
    description: `Admissions for ${year} at ARISE International School of Excellence, Salem: seats and dates, age of entry, admission steps, documents, fees and school hours.`,
    path: "/admissions",
    social: "admissions",
  });
}

const feeStructure = academicDocuments.filter((doc) => doc.ref === "C1");
const [latestTen] = classTenResults;
const [latestTwelve] = classTwelveResults;

const dayKey = [
  { kind: "assembly", label: "Arrival and assembly" },
  { kind: "period", label: "Periods" },
  { kind: "break", label: "Breaks and lunch" },
  { kind: "home", label: "Home time" },
  { kind: "evening", label: "Senior secondary special classes" },
];

export default async function AdmissionsPage() {
  const today = todayInIndia();
  const start = admissionYear(today);
  const { campaign, sample } = await loadCampaign();
  const view = campaignView(campaign, today);
  const message = admissionMessage(start);

  /** How each counted class stands, for the class finder's answer. */
  const seatsByClass = view.seats
    ? Object.fromEntries(view.seats.classes.map((line) => [line.name, `${seatText(line)}, as counted on ${plainDay(view.seats!.on)}.`]))
    : undefined;

  /** What a parent can do at each step, shown under the step itself. */
  const stepActions: Record<string, ReactNode> = {
    Enquire: (
      <>
        <WhatsAppLink className="link-arrow" message={message} place="steps">
          WhatsApp the admissions office
        </WhatsAppLink>
        <a href="#call-back" className="link-arrow">
          Request a call back
        </a>
        <a href={school.enquiries.phoneHref} className="link-arrow">
          Call {school.enquiries.phoneDisplay}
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

  return (
    <>
      <AdmissionsHero view={view} today={today} start={start} sample={sample} />

      <CampaignBoard view={view} today={today} start={start} />

      <section className="section on-mist callback" id="call-back" aria-labelledby="callback-title">
        <div className="wrap callback-layout">
          <div className="callback-intro">
            <h2 id="callback-title" className="title-1" {...reveal("words")}>
              <Words text="A call from the admissions office" />
            </h2>
            <p className="lead mt-5">
              Leave a name and a number. The office rings you about your child&apos;s class, the fees and a time to visit.
            </p>
            <dl className="callback-facts">
              <div>
                <dt>Calls are made</dt>
                <dd>
                  {school.officeHours.days}, {school.officeHours.time}
                </dd>
              </div>
              <div>
                <dt>Sooner</dt>
                <dd>
                  <WhatsAppLink className="text-link" message={message} place="call-back">
                    WhatsApp {school.enquiries.phoneDisplay}
                  </WhatsAppLink>{" "}
                  or call{" "}
                  <a href={school.enquiries.phoneHref} className="text-link">
                    the same number
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="callback-card">
            <CallBackForm canSend={canDeliver()} />
          </div>
        </div>
      </section>

      <section className="section on-white week" aria-labelledby="week-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="week-title" className="title-1" {...reveal("words")}>
              <Words text="Studies, Skills and Sports in every week" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              What a place at ARISE gives a child, from the Children&apos;s Hut to the board years.
            </p>
          </div>
          <ul className="week-cards">
            {weekAtArise.map((part) => (
              <li key={part.name} className="week-card">
                <Photo image={picture(part.photo)} sizes="(min-width: 52rem) 30vw, 100vw" className="ratio-4x3" />
                <h3 className="title-3 mt-5">{part.name}</h3>
                <p className="mt-2">{part.text}</p>
                <p className="mt-3">
                  <Link href={part.href} className="link-arrow">
                    {part.link}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
          <dl className="facts">
            <div>
              <dt>{school.board} affiliation</dt>
              <dd>No. {school.affiliationNumber}, to senior secondary level until 31 March 2029</dd>
            </div>
            <div>
              <dt>Class 10 board result, {latestTen.year}</dt>
              <dd>
                {latestTen.passed} of {latestTen.registered} passed
              </dd>
            </div>
            {latestTwelve.passed !== null && (
              <div>
                <dt>Class 12 board result, {latestTwelve.year}</dt>
                <dd>
                  {latestTwelve.passed} of {latestTwelve.registered} passed
                </dd>
              </div>
            )}
            <div>
              <dt>Campus</dt>
              <dd>28 classrooms with smart boards and 6 laboratories</dd>
            </div>
          </dl>
          <p className="mt-6">
            <Link href="/resources/mandatory-public-disclosure" className="link-arrow">
              As filed in the mandatory public disclosure
            </Link>
          </p>
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="class-title" id="find-class">
        <div className="wrap">
          <h2 id="class-title" className="sr-only">
            Which class
          </h2>
          <ClassFinder startYear={start} seats={seatsByClass} />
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

      <section className="section on-white" aria-labelledby="steps-title">
        <div className="wrap steps-layout">
          <div className="steps-intro">
            <h2 id="steps-title" className="title-1" {...reveal("words")}>
              <Words text="How admission works" />
            </h2>
            <p className="lead mt-5">Six steps, from the first question to the first morning at school.</p>
          </div>
          <ol className="steps" {...reveal("stagger")}>
            {[...admissionSteps, { title: firstDay.title, text: firstDay.short, short: firstDay.short }].map((step, index) => (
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
            ))}
          </ol>
        </div>
      </section>

      <section className="section on-mist" id="documents" aria-labelledby="documents-title">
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

      <section className="section on-white" aria-labelledby="fees-title">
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
                Message the admissions office on{" "}
                <WhatsAppLink className="text-link" message={message} place="questions">
                  WhatsApp
                </WhatsAppLink>
                ,{" "}
                <a href="#call-back" className="text-link">
                  ask for a call back
                </a>
                , or call{" "}
                <a href={school.enquiries.phoneHref} className="text-link">
                  {school.enquiries.phoneDisplay}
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

      <section className="visit on-dark" aria-labelledby="close-title" data-place="closing">
        <Photo image={picture(admissionsPhotos.closing)} sizes="(min-width: 64rem) 58vw, 100vw" />
        <div className="visit-panel on-dark">
          <h2 id="close-title" className="title-2">
            It starts with one message
          </h2>
          <p className="lead mt-4">
            Say which class you are asking about. The admissions office answers about seats and fees, and arranges a time
            to see the school.
          </p>
          <div className="actions adm-actions mt-7">
            <WhatsAppLink className="btn btn-primary" message={message} place="closing">
              <WhatsAppMark />
              WhatsApp the admissions office
            </WhatsAppLink>
            <a href="#call-back" className="btn btn-line">
              Request a call back
            </a>
          </div>
          <p className="mt-6">
            <Link href="/admissions/schedule-visit" className="link-arrow">
              Schedule a campus visit
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
