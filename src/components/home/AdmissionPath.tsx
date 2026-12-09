import Link from "next/link";
import type { CSSProperties } from "react";
import { admissionSteps, firstDay } from "@/content/admissions";
import { school } from "@/content/school";
import { reveal } from "@/lib/motion";

/** The admission steps as a staircase, from the first call to the first day of school. */
export function AdmissionPath() {
  const steps = [...admissionSteps, firstDay];
  return (
    <section className="path on-dark" aria-labelledby="path-title">
      <div className="wrap">
        <div className="path-head">
          <h2 id="path-title" className="title-1" {...reveal("rise")}>
            From the first call to the first day
          </h2>
          <p className="lead" {...reveal("rise")}>
            What happens between your first question and your child’s first morning at school, in order.
          </p>
        </div>

        <ol className="path-steps" {...reveal("stagger")}>
          {steps.map((step, index) => (
            <li key={step.title} className="path-step" style={{ "--i": index } as CSSProperties}>
              {/* A solid block per step; on wide screens each stands taller than the last. */}
              <span className="path-block" aria-hidden="true">
                <span className="path-number">{index + 1}</span>
              </span>
              <h3 className="path-title">{step.title}</h3>
              <p className="path-text">{step.short}</p>
            </li>
          ))}
        </ol>

        <div className="path-actions">
          <Link href="/admissions/schedule-visit" className="btn btn-primary">
            Schedule a campus visit
          </Link>
          <Link href="/admissions/enquiry" className="btn btn-line">
            Send an enquiry
          </Link>
          <a href={school.enquiries.phoneHref} className="path-call">
            Or call {school.enquiries.phoneDisplay}
          </a>
        </div>
        <p className="path-more">
          <Link href="/admissions" className="link-arrow">
            Ages, documents and fees in full
          </Link>
        </p>
      </div>
    </section>
  );
}
