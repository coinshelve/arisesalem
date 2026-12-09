"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { enquiryGrades } from "@/content/academics";
import { school, whatsappLink } from "@/content/school";
import {
  contactMethods,
  enquiryMessage,
  latestVisitDate,
  limits,
  readEnquiry,
  todayInIndia,
  validateEnquiry,
  visitTimes,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryKind,
} from "@/lib/enquiry";
import { external } from "@/lib/links";
import { useHydrated } from "@/lib/useHydrated";

type Status =
  | { state: "editing" }
  | { state: "sending" }
  | { state: "received" }
  | { state: "failed"; tooMany: boolean; message: string }
  | { state: "handoff"; channel: "whatsapp" | "email"; message: string };

const order: EnquiryField[] = [
  "parentName",
  "phone",
  "email",
  "grade",
  "contactMethod",
  "visitDate",
  "visitTime",
  "message",
  "consent",
];

const fieldId = (name: EnquiryField) => `enquiry-${name}`;

const mailLink = (kind: EnquiryKind, body: string) =>
  `mailto:${school.enquiries.email}?subject=${encodeURIComponent(
    kind === "visit" ? "Campus visit request" : "Admission enquiry",
  )}&body=${encodeURIComponent(body)}`;

function Field({
  name,
  label,
  optional,
  error,
  children,
}: {
  name: EnquiryField;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={fieldId(name)}>
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p className="error" id={`${fieldId(name)}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * `canSend` is true only when the site has somewhere to deliver enquiries. Otherwise the
 * form prepares a WhatsApp or email message and says clearly that nothing has been sent.
 */
export function EnquiryForm({ kind, canSend }: { kind: EnquiryKind; canSend: boolean }) {
  const hydrated = useHydrated();
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ state: "editing" });
  const [attempt, setAttempt] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  const gradeSelect = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    openedAt.current = performance.now();
    // The class finder links here with ?grade=, so the class it found is already chosen.
    const wanted = new URLSearchParams(window.location.search).get("grade");
    if (wanted && gradeSelect.current && enquiryGrades.includes(wanted)) gradeSelect.current.value = wanted;
  }, []);

  // Move focus to whatever needs reading after a submission.
  useEffect(() => {
    if (attempt === 0) return;
    if (summary.current) summary.current.focus();
    else outcome.current?.focus();
  }, [attempt]);

  const today = hydrated ? todayInIndia() : "";
  const problems = order.filter((name) => errors[name]);

  const control = (name: EnquiryField) => ({
    id: fieldId(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const enquiry = readEnquiry({ ...data, kind });
    const found = validateEnquiry(enquiry, todayInIndia());
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setStatus({ state: "editing" });
      setAttempt((n) => n + 1);
      return;
    }

    const message = enquiryMessage(enquiry);

    if (!canSend) {
      const channel = submitter?.value === "email" ? "email" : "whatsapp";
      if (channel === "email") window.location.href = mailLink(kind, message);
      else window.open(whatsappLink(message), "_blank", "noopener");
      setStatus({ state: "handoff", channel, message });
      setAttempt((n) => n + 1);
      return;
    }

    setStatus({ state: "sending" });
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...enquiry,
          extra_field: data.extra_field ?? "",
          elapsed: Math.round(performance.now() - openedAt.current),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const body = (await response.json().catch(() => null)) as { result?: string; errors?: EnquiryErrors } | null;

      if (response.ok && body?.result === "received") {
        setStatus({ state: "received" });
      } else if (response.status === 422 && body?.errors) {
        setErrors(body.errors);
        setStatus({ state: "editing" });
      } else {
        setStatus({ state: "failed", tooMany: response.status === 429, message });
      }
    } catch {
      setStatus({ state: "failed", tooMany: false, message });
    }
    setAttempt((n) => n + 1);
  }

  if (status.state === "received") {
    return (
      <div ref={outcome} tabIndex={-1} className="notice notice-ok" data-result="received">
        <p className="title-3 font-serif">
          {kind === "visit" ? "Your visit request has reached the school" : "Your enquiry has reached the school"}
        </p>
        <p className="mt-2">
          {kind === "visit"
            ? "The visit is confirmed only when the office replies to you."
            : "The admissions office will reply using the contact method you chose."}{" "}
          The office is open {school.officeHours.days}, {school.officeHours.time}.
        </p>
        <p className="mt-4">
          <Link href="/" className="link-arrow">
            Back to the home page
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form className="form" method="post" noValidate onSubmit={onSubmit}>
      {problems.length > 0 && (
        <div ref={summary} tabIndex={-1} className="notice notice-error">
          <p className="font-bold">
            {problems.length === 1 ? "Please check one detail." : `Please check ${problems.length} details.`}
          </p>
          <ul className="mt-2">
            {problems.map((name) => (
              <li key={name}>
                <a
                  href={`#${fieldId(name)}`}
                  className="text-link inline-block py-0.5"
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(fieldId(name))?.focus();
                  }}
                >
                  {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <noscript>
        <p className="notice">
          This form needs JavaScript. Please call or WhatsApp {school.enquiries.phoneDisplay}, or write to{" "}
          {school.enquiries.email}.
        </p>
      </noscript>

      <Field name="parentName" label="Parent or guardian name" error={errors.parentName}>
        <input {...control("parentName")} className="input" autoComplete="name" maxLength={limits.parentName} required />
      </Field>

      <div className="form-pair">
        <Field name="phone" label="Phone number" error={errors.phone}>
          <input {...control("phone")} className="input" type="tel" autoComplete="tel" maxLength={limits.phone} required />
        </Field>
        <Field name="email" label="Email" optional error={errors.email}>
          <input {...control("email")} className="input" type="email" autoComplete="email" maxLength={limits.email} />
        </Field>
      </div>

      <Field name="grade" label="Grade your child would join" error={errors.grade}>
        <select {...control("grade")} ref={gradeSelect} className="input" defaultValue="" required>
          <option value="" disabled>
            No grade chosen
          </option>
          {enquiryGrades.map((grade) => (
            <option key={grade}>{grade}</option>
          ))}
        </select>
      </Field>

      <fieldset className="field" aria-describedby={errors.contactMethod ? `${fieldId("contactMethod")}-error` : undefined}>
        <legend>How should the school contact you?</legend>
        <div className="flex flex-wrap gap-x-8">
          {contactMethods.map((method, index) => (
            <label key={method} className="choice">
              <input
                type="radio"
                name="contactMethod"
                value={method}
                id={index === 0 ? fieldId("contactMethod") : undefined}
                defaultChecked={index === 0}
              />
              <span>{method}</span>
            </label>
          ))}
        </div>
        {errors.contactMethod && (
          <p className="error" id={`${fieldId("contactMethod")}-error`}>
            {errors.contactMethod}
          </p>
        )}
      </fieldset>

      {kind === "visit" && (
        <div className="form-pair">
          <Field name="visitDate" label="Day you would like to visit" error={errors.visitDate}>
            <input
              {...control("visitDate")}
              className="input"
              type="date"
              min={today || undefined}
              max={today ? latestVisitDate(today) : undefined}
              required
            />
          </Field>
          <Field name="visitTime" label="Time of day" error={errors.visitTime}>
            <select {...control("visitTime")} className="input" defaultValue="No preference">
              {visitTimes.map((time) => (
                <option key={time}>{time}</option>
              ))}
            </select>
          </Field>
        </div>
      )}

      <Field name="message" label={kind === "visit" ? "Anything you would like to see or ask" : "Your question"} optional error={errors.message}>
        <textarea {...control("message")} className="input" maxLength={limits.message} />
      </Field>

      {/* Hidden from people; automated senders tend to fill it in. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-extra">Leave this empty</label>
        <input id="enquiry-extra" name="extra_field" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <label className="choice font-normal">
          <input type="checkbox" {...control("consent")} required />
          <span>I agree that ARISE may use these details to reply to me about admission.</span>
        </label>
        {errors.consent && (
          <p className="error" id={`${fieldId("consent")}-error`}>
            {errors.consent}
          </p>
        )}
        <p className="small">
          <Link href="/privacy" className="text-link">
            How your details are used
          </Link>
        </p>
      </div>

      {canSend ? (
        <div className="actions">
          <button type="submit" className="btn btn-blue" disabled={!hydrated || status.state === "sending"}>
            {status.state === "sending" ? "Sending" : kind === "visit" ? "Request visit" : "Send enquiry"}
          </button>
        </div>
      ) : (
        <div>
          <p className="small mb-3 text-muted">
            This website does not send the form itself. Your details are placed in a WhatsApp or email message for you to
            check and send.
          </p>
          <div className="actions">
            <button type="submit" value="whatsapp" className="btn btn-blue" disabled={!hydrated}>
              Continue on WhatsApp
            </button>
            <button type="submit" value="email" className="btn btn-line" disabled={!hydrated}>
              Continue by email
            </button>
          </div>
        </div>
      )}

      <div aria-live="polite">
        {status.state === "handoff" && (
          <div ref={outcome} tabIndex={-1} className="notice" data-result="handoff">
            <p className="font-bold">Not sent yet</p>
            <p className="mt-1">
              {status.channel === "whatsapp"
                ? "Your message is ready in WhatsApp. It reaches the school only once it is sent from there."
                : "Your email app should now show the message. It reaches the school only once it is sent."}
            </p>
            <p className="mt-3">
              If nothing opened, the same message is in{" "}
              {status.channel === "whatsapp" ? (
                <a href={whatsappLink(status.message)} className="text-link" {...external}>
                  this WhatsApp link<span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <a href={mailLink(kind, status.message)} className="text-link">
                  this email link
                </a>
              )}
              , or the office is on{" "}
              <a href={school.enquiries.phoneHref} className="text-link">
                {school.enquiries.phoneDisplay}
              </a>
              .
            </p>
          </div>
        )}
        {status.state === "failed" && (
          <div ref={outcome} tabIndex={-1} className="notice notice-error" data-result="failed">
            <p className="font-bold">Your details were not sent</p>
            <p className="mt-1">
              {status.tooMany
                ? "There have been several attempts from this connection. Please wait ten minutes, or use one of these instead."
                : "Something went wrong between this page and the school. Please try again, or use one of these instead."}
            </p>
            <p className="mt-3">
              <a href={whatsappLink(status.message)} className="text-link" {...external}>
                Send on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              or call{" "}
              <a href={school.enquiries.phoneHref} className="text-link">
                {school.enquiries.phoneDisplay}
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </form>
  );
}
