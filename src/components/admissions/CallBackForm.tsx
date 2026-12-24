"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { enquiryGrades } from "@/content/academics";
import { school, whatsappLink } from "@/content/school";
import { arrivalRef, note } from "@/lib/ads";
import {
  callTimes,
  enquiryMessage,
  limits,
  minFillMs,
  readEnquiry,
  todayInIndia,
  unsureGrade,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryField,
} from "@/lib/enquiry";
import { external } from "@/lib/links";
import { useHydrated } from "@/lib/useHydrated";

type Status =
  | { state: "editing" }
  | { state: "sending" }
  | { state: "received"; phone: string }
  | { state: "failed"; tooMany: boolean; message: string }
  | { state: "handoff"; message: string };

type Values = { parentName: string; phone: string; grade: string; callTime: string };

const fields: Array<keyof Values> = ["parentName", "phone", "grade", "callTime"];
const fieldId = (name: keyof Values) => `callback-${name}`;

/**
 * The short form on the Admissions page: a name, a number and a class, and the admissions
 * office rings back. One step, three boxes.
 *
 * `canSend` is true only when the site has somewhere to deliver requests (src/lib/deliver.ts).
 * Otherwise the form places the request in a WhatsApp message for the parent to send, and says
 * plainly that nothing has been sent yet.
 *
 * Sending the form is the parent's agreement to be rung about admission: the line under the
 * button says so, and nothing else is done with the number.
 */
export function CallBackForm({ canSend }: { canSend: boolean }) {
  const hydrated = useHydrated();
  const [values, setValues] = useState<Values>({ parentName: "", phone: "", grade: "", callTime: callTimes[0] });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ state: "editing" });
  const [focusRequest, setFocusRequest] = useState(0);
  const openedAt = useRef(0);
  const summary = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);

  useEffect(() => {
    openedAt.current = performance.now();
  }, []);

  // After a failed attempt the list of what to fix is read first.
  useEffect(() => {
    if (focusRequest > 0) summary.current?.focus();
  }, [focusRequest]);

  // The result of sending needs reading too.
  useEffect(() => {
    if (status.state === "received" || status.state === "failed" || status.state === "handoff") outcome.current?.focus();
  }, [status.state]);

  const request = (next: Values = values) => readEnquiry({ ...next, kind: "callback", consent: true, ref: arrivalRef() });
  const problems = fields.filter((name) => errors[name as EnquiryField]);

  function recheck(name: keyof Values, next: Values) {
    const found = validateEnquiry(request(next), todayInIndia())[name as EnquiryField];
    setErrors((previous) => {
      const copy = { ...previous };
      if (found) copy[name as EnquiryField] = found;
      else delete copy[name as EnquiryField];
      return copy;
    });
  }

  function set<K extends keyof Values>(name: K, value: Values[K]) {
    const next = { ...values, [name]: value };
    setValues(next);
    // A message already on show is cleared the moment the answer is right.
    if (errors[name as EnquiryField]) recheck(name, next);
  }

  /** A box is checked when the reader leaves it, once something has been typed. */
  const onLeave = (name: keyof Values) => () => {
    if (values[name].trim()) recheck(name, values);
  };

  const control = (name: keyof Values) => ({
    id: fieldId(name),
    name,
    "aria-invalid": errors[name as EnquiryField] ? (true as const) : undefined,
    "aria-describedby": errors[name as EnquiryField] ? `${fieldId(name)}-error` : undefined,
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const extra = (event.currentTarget.elements.namedItem("extra_field") as HTMLInputElement | null)?.value ?? "";
    const enquiry = request();
    const found = validateEnquiry(enquiry, todayInIndia());
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFocusRequest((n) => n + 1);
      return;
    }
    setErrors({});
    const message = enquiryMessage(enquiry);

    if (!canSend) {
      window.open(whatsappLink(message), "_blank", "noopener");
      note("callback_handoff", { grade: enquiry.grade });
      setStatus({ state: "handoff", message });
      return;
    }

    setStatus({ state: "sending" });
    try {
      // Three boxes can be filled faster than the server believes a person can (a phone's
      // autofill does it in a second), so a quick sender waits out the difference here.
      const early = minFillMs + 200 - (performance.now() - openedAt.current);
      if (early > 0) await new Promise((resolve) => setTimeout(resolve, early));
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...enquiry, extra_field: extra, elapsed: Math.round(performance.now() - openedAt.current) }),
        signal: AbortSignal.timeout(15000),
      });
      const body = (await response.json().catch(() => null)) as { result?: string; errors?: EnquiryErrors } | null;
      if (response.ok && body?.result === "received") {
        note("callback_sent", { grade: enquiry.grade });
        setStatus({ state: "received", phone: enquiry.phone });
      } else if (response.status === 422 && body?.errors) {
        setStatus({ state: "editing" });
        setErrors(body.errors);
        setFocusRequest((n) => n + 1);
      } else {
        setStatus({ state: "failed", tooMany: response.status === 429, message });
      }
    } catch {
      setStatus({ state: "failed", tooMany: false, message });
    }
  }

  if (status.state === "received") {
    return (
      <div ref={outcome} tabIndex={-1} className="notice notice-ok flow-done callback-done" data-result="received">
        <svg className="flow-tick" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">
          <path d="M10 25l10 10 18-22" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
        </svg>
        <p className="title-3 font-serif">Your request has reached the school</p>
        <p className="mt-2">
          The admissions office will call {status.phone}. The office is open {school.officeHours.days},{" "}
          {school.officeHours.time}.
        </p>
      </div>
    );
  }

  return (
    <form className="form callback-form" method="post" noValidate onSubmit={onSubmit} data-place="call-back">
      {problems.length > 0 && focusRequest > 0 && (
        <div ref={summary} tabIndex={-1} className="notice notice-error">
          <p className="font-bold">{problems.length === 1 ? "Please check one detail." : `Please check ${problems.length} details.`}</p>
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
                  {errors[name as EnquiryField]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <noscript>
        <p className="notice">
          This form needs JavaScript. Please call or WhatsApp {school.enquiries.phoneDisplay} instead.
        </p>
      </noscript>

      <div className="field">
        <label htmlFor={fieldId("parentName")}>Your name</label>
        <input
          {...control("parentName")}
          className="input"
          autoComplete="name"
          maxLength={limits.parentName}
          value={values.parentName}
          onChange={(event) => set("parentName", event.target.value)}
          onBlur={onLeave("parentName")}
          required
        />
        {errors.parentName && (
          <p className="error" id={`${fieldId("parentName")}-error`}>
            {errors.parentName}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor={fieldId("phone")}>Phone number</label>
        <input
          {...control("phone")}
          className="input"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={limits.phone}
          value={values.phone}
          onChange={(event) => set("phone", event.target.value)}
          onBlur={onLeave("phone")}
          required
        />
        {errors.phone && (
          <p className="error" id={`${fieldId("phone")}-error`}>
            {errors.phone}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor={fieldId("grade")}>Class your child would join</label>
        <select {...control("grade")} className="input" value={values.grade} onChange={(event) => set("grade", event.target.value)} required>
          <option value="">Choose a class</option>
          {enquiryGrades.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
          <option value={unsureGrade}>{unsureGrade}</option>
        </select>
        {errors.grade && (
          <p className="error" id={`${fieldId("grade")}-error`}>
            {errors.grade}
          </p>
        )}
      </div>

      <fieldset className="field" aria-describedby={errors.callTime ? `${fieldId("callTime")}-error` : undefined}>
        <legend>Best time to call</legend>
        <div className="chip-row">
          {callTimes.map((time, index) => (
            <label key={time} className="chip">
              <input
                type="radio"
                name="callTime"
                value={time}
                id={index === 0 ? fieldId("callTime") : undefined}
                checked={values.callTime === time}
                onChange={() => set("callTime", time)}
              />
              <span>{time}</span>
            </label>
          ))}
        </div>
        {errors.callTime && (
          <p className="error" id={`${fieldId("callTime")}-error`}>
            {errors.callTime}
          </p>
        )}
      </fieldset>

      {/* Hidden from people; automated senders tend to fill it in. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="callback-extra">Leave this empty</label>
        <input id="callback-extra" name="extra_field" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="callback-send">
        <button type="submit" className="btn btn-blue" disabled={!hydrated || status.state === "sending"}>
          {status.state === "sending" ? "Sending" : canSend ? "Request a call back" : "Continue on WhatsApp"}
        </button>
        <p className="small text-muted">
          {canSend
            ? "By sending this you agree that ARISE may call or message this number about admission."
            : "This website does not send the form itself. Your details are placed in a WhatsApp message for you to check and send, and ARISE may then call or message this number about admission."}{" "}
          <Link href="/privacy" className="text-link">
            How your details are used
          </Link>
        </p>
      </div>

      <div aria-live="polite">
        {status.state === "handoff" && (
          <div ref={outcome} tabIndex={-1} className="notice" data-result="handoff">
            <p className="font-bold">Not sent yet</p>
            <p className="mt-1">Your message is ready in WhatsApp. It reaches the school only once it is sent from there.</p>
            <p className="mt-3">
              If nothing opened, the same message is in{" "}
              <a href={whatsappLink(status.message)} className="text-link" {...external}>
                this WhatsApp link
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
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
                Send on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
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
