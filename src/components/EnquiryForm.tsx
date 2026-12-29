"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { WhatsAppMark } from "@/components/WhatsAppLink";
import { school, whatsappLink } from "@/content/school";
import { arrivalRef, note } from "@/lib/ads";
import {
  anyDay,
  enquiryLines,
  enquiryMessage,
  formatDay,
  gradeChoices,
  kindNames,
  limits,
  minFillMs,
  readEnquiry,
  thanks,
  todayInIndia,
  validateEnquiry,
  visitDays,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryKind,
} from "@/lib/enquiry";
import { external } from "@/lib/links";
import { useHydrated } from "@/lib/useHydrated";

type Status =
  | { state: "editing" }
  | { state: "sending" }
  | { state: "received"; message: string }
  | { state: "failed"; tooMany: boolean; message: string }
  | { state: "handoff"; channel: "whatsapp" | "email"; message: string };

type Values = { grade: string; visitDate: string; parentName: string; phone: string; email: string; message: string };

/** The order the boxes are on the page, for the list of what to put right. */
const order: EnquiryField[] = ["grade", "visitDate", "parentName", "phone", "email", "message", "consent"];

const stepNames = ["Your details", "Check and send"];

const kindChoices: Array<[EnquiryKind, string]> = [
  ["enquiry", "Ask about admission"],
  ["visit", "Visit the campus"],
];

const subscribeNever = () => () => {};

/** The grade named in the address (?grade=Pre%20KG), if it is one the form offers. */
function readLinkedGrade() {
  const wanted = new URLSearchParams(window.location.search).get("grade") ?? "";
  return gradeChoices.includes(wanted) ? wanted : "";
}

/** Read outside the component: a clock is not something a render may depend on. */
const clock = () => performance.now();

const fieldId = (name: EnquiryField) => `enquiry-${name}`;

const mailLink = (kind: EnquiryKind, body: string) =>
  `mailto:${school.enquiries.email}?subject=${encodeURIComponent(kindNames[kind])}&body=${encodeURIComponent(body)}`;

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
        {optional && <span className="field-optional"> (optional)</span>}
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
 * The admission enquiry and the campus visit request: one form, two steps. The first asks for
 * the details, the second shows them on a slip to read over before sending. A visit has one more
 * list, for the day.
 *
 * It is the same form on its own pages (`variant="page"`) and in the pop-up that every link to
 * those pages opens (`variant="dialog"`, see EnquiryDialog.tsx).
 *
 * `canSend` is true only when the site has somewhere to deliver a request (src/lib/deliver.ts).
 * The school then has everything the moment a parent submits, and the parent is thanked and
 * offered the same message on WhatsApp as well. Without a destination the form places the
 * details in a WhatsApp message (or an email) for the parent to send, and says so plainly.
 */
export function EnquiryForm({
  kind: firstKind,
  canSend,
  variant = "page",
  initialGrade,
  asked = 0,
  onClose,
}: {
  kind: EnquiryKind;
  canSend: boolean;
  variant?: "page" | "dialog";
  initialGrade?: string;
  /** Goes up each time a link opens the pop-up */
  asked?: number;
  onClose?: () => void;
}) {
  const hydrated = useHydrated();
  const [kind, setKind] = useState<EnquiryKind>(firstKind);
  const [typed, setValues] = useState<Values>({
    grade: initialGrade && gradeChoices.includes(initialGrade) ? initialGrade : "",
    visitDate: anyDay,
    parentName: "",
    phone: "",
    email: "",
    message: "",
  });
  // A link to the form page can name the grade, so it is already chosen.
  const linkedGrade = useSyncExternalStore(
    subscribeNever,
    () => (variant === "page" ? readLinkedGrade() : ""),
    () => "",
  );
  const values: Values = { ...typed, grade: typed.grade || linkedGrade };
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<Status>({ state: "editing" });
  const [step, setStep] = useState<0 | 1>(0);
  const [focusRequest, setFocusRequest] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);
  const pendingFocus = useRef<"heading" | "summary" | EnquiryField>("heading");

  // Opened again, the form changes only what the link names, and a request already sent makes way
  // for the next one. The name and the number stay, so nobody types them twice.
  const [answered, setAnswered] = useState(asked);
  if (asked !== answered) {
    setAnswered(asked);
    const grade = initialGrade && gradeChoices.includes(initialGrade) ? initialGrade : typed.grade;
    const sent = status.state === "received" || status.state === "handoff";
    if (sent || firstKind !== kind || grade !== typed.grade) {
      setKind(firstKind);
      setValues({ ...typed, grade, ...(sent && { visitDate: anyDay, message: "" }) });
      setErrors({});
      setShowSummary(false);
      setStatus({ state: "editing" });
      setStep(0);
    }
  }

  const title = kind === "visit" ? "Schedule a visit" : "Send an enquiry";

  useEffect(() => {
    openedAt.current = clock();
    // In the pop-up, reading starts at the title.
    if (variant === "dialog") heading.current?.focus();
  }, [variant]);

  // Move focus to whatever needs reading after a step change or a failed attempt.
  useEffect(() => {
    if (focusRequest === 0) return;
    const wanted = pendingFocus.current;
    const target =
      wanted === "summary" ? summary.current : wanted === "heading" ? heading.current : document.getElementById(fieldId(wanted));
    (target ?? heading.current)?.focus();
  }, [focusRequest]);

  // The result of sending needs reading too.
  useEffect(() => {
    if (status.state === "editing" || status.state === "sending") return;
    outcome.current?.focus();
  }, [status.state]);

  const problems = order.filter((name) => errors[name]);

  const control = (name: keyof Values) => ({
    id: fieldId(name),
    name,
    className: "input",
    value: values[name],
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
  });

  // A parent who arrived from an advertisement sends its name along (src/lib/ads.ts).
  const enquiryOf = (next: Values = values, as: EnquiryKind = kind) => readEnquiry({ ...next, kind: as, consent: true, ref: arrivalRef() });

  /** Checks one box again: a message goes the moment its answer is right. */
  function recheck(name: keyof Values, next: Values) {
    const found = validateEnquiry(enquiryOf(next), todayInIndia())[name];
    setErrors((previous) => {
      const copy = { ...previous };
      if (found) copy[name] = found;
      else delete copy[name];
      return copy;
    });
  }

  function set(name: keyof Values, value: string) {
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) recheck(name, next);
  }

  /** A box is checked when the reader leaves it, once something has been typed. */
  const onLeave = (name: keyof Values) => () => {
    if (values[name].trim()) recheck(name, values);
  };

  function show(next: 0 | 1, focus: "heading" | keyof Values = "heading") {
    pendingFocus.current = focus;
    setShowSummary(false);
    setStep(next);
    if (status.state !== "editing") setStatus({ state: "editing" });
    setFocusRequest((n) => n + 1);
  }

  function failed(found: EnquiryErrors) {
    setErrors(found);
    setStep(0);
    setShowSummary(true);
    pendingFocus.current = "summary";
    setFocusRequest((n) => n + 1);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const extra = (event.currentTarget.elements.namedItem("extra_field") as HTMLInputElement | null)?.value ?? "";
    const enquiry = enquiryOf();
    const found = validateEnquiry(enquiry, todayInIndia());
    if (Object.keys(found).length > 0) {
      failed(found);
      return;
    }
    if (step === 0) {
      setErrors({});
      show(1);
      return;
    }

    const message = enquiryMessage(enquiry);
    const about = { kind, grade: enquiry.grade };

    if (!canSend) {
      const channel = submitter?.value === "email" ? "email" : "whatsapp";
      if (channel === "email") window.location.assign(mailLink(kind, message));
      else window.open(whatsappLink(message), "_blank", "noopener");
      note("enquiry_handoff", { ...about, channel });
      setStatus({ state: "handoff", channel, message });
      return;
    }

    setStatus({ state: "sending" });
    try {
      // A phone's autofill can finish the form faster than the server believes a person can, so a
      // quick sender waits out the difference here.
      const early = minFillMs + 200 - (clock() - openedAt.current);
      if (early > 0) await new Promise((resolve) => setTimeout(resolve, early));
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...enquiry, extra_field: extra, elapsed: Math.round(clock() - openedAt.current) }),
        signal: AbortSignal.timeout(20000),
      });
      const body = (await response.json().catch(() => null)) as { result?: string; errors?: EnquiryErrors } | null;

      if (response.ok && body?.result === "received") {
        note("enquiry_sent", about);
        setStatus({ state: "received", message });
      } else if (response.status === 422 && body?.errors) {
        setStatus({ state: "editing" });
        failed(body.errors);
      } else {
        setStatus({ state: "failed", tooMany: response.status === 429, message });
      }
    } catch {
      setStatus({ state: "failed", tooMany: false, message });
    }
  }

  if (status.state === "received") {
    return (
      <div ref={outcome} tabIndex={-1} className="flow flow-done" data-variant={variant} data-result="received">
        <svg className="flow-tick" viewBox="0 0 48 48" width="64" height="64" aria-hidden="true" focusable="false">
          <path d="M10 25l10 10 18-22" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
        </svg>
        <p className="flow-thanks">{thanks}</p>
        <p>
          The school has your details. The office is open {school.officeHours.days}, {school.officeHours.time}.
        </p>
        <div className="flow-done-actions">
          <a
            href={whatsappLink(status.message)}
            className="btn btn-primary btn-key"
            {...external}
            onClick={() => note("whatsapp_click", { place: "thank-you" })}
          >
            <WhatsAppMark />
            Send it on WhatsApp too
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {variant === "dialog" ? (
            <button type="button" className="btn btn-line" onClick={onClose}>
              Done
            </button>
          ) : (
            <Link href="/" className="btn btn-line">
              Home page
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (status.state === "handoff") {
    const whatsapp = status.channel === "whatsapp";
    return (
      <div ref={outcome} tabIndex={-1} className="flow flow-done" data-variant={variant} data-result="handoff">
        <p className="flow-thanks">One thing left: send the message.</p>
        <p>
          Your details are ready in {whatsapp ? "WhatsApp" : "your email app"}. Once you send them from there, the school will
          call you within 1 hour during school hours.
        </p>
        <div className="flow-done-actions">
          {whatsapp ? (
            <a href={whatsappLink(status.message)} className="btn btn-primary btn-key" {...external}>
              <WhatsAppMark />
              Open WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <a href={mailLink(kind, status.message)} className="btn btn-primary btn-key">
              Open the email
            </a>
          )}
          <button type="button" className="btn btn-line" onClick={() => show(1)}>
            Back
          </button>
        </div>
        <p>
          Or call{" "}
          <a href={school.enquiries.phoneHref} className="text-link">
            {school.enquiries.phoneDisplay}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form className="flow form" data-variant={variant} data-step={step + 1} method="post" noValidate onSubmit={onSubmit}>
      <div className="flow-head">
        {/* On a page of its own the form opens under that page's heading, which says the same */}
        <h2 id="flow-title" ref={heading} tabIndex={-1} className={variant === "page" && step === 0 ? "flow-title sr-only" : "flow-title"}>
          {step === 0 ? title : "Check and send"}
        </h2>
        <ol className="flow-steps">
          {stepNames.map((name, index) => (
            <li key={name} data-state={index < step ? "done" : index === step ? "now" : "next"} aria-current={index === step ? "step" : undefined}>
              <span aria-hidden="true">{index + 1}</span> {name}
            </li>
          ))}
        </ol>
      </div>

      {showSummary && problems.length > 0 && (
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
                  {errors[name]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <noscript>
        <p className="notice">
          This form needs JavaScript. Please call or WhatsApp {school.enquiries.phoneDisplay}, or write to {school.enquiries.email}.
        </p>
      </noscript>

      {step === 0 ? (
        <div className="flow-body" key="details">
          <div className="form-pair">
            <div className="field">
              <label htmlFor="enquiry-kind">I would like to</label>
              <select
                id="enquiry-kind"
                name="kind"
                className="input"
                value={kind}
                onChange={(event) => setKind(event.target.value as EnquiryKind)}
              >
                {kindChoices.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <Field name="grade" label="Grade" error={errors.grade}>
              <select {...control("grade")} onChange={(event) => set("grade", event.target.value)} required>
                <option value="">Choose a grade</option>
                {gradeChoices.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {kind === "visit" && (
            <Field name="visitDate" label="Preferred day" error={errors.visitDate}>
              <select {...control("visitDate")} onChange={(event) => set("visitDate", event.target.value)}>
                <option value={anyDay}>Any day, Monday to Saturday</option>
                {hydrated &&
                  visitDays(todayInIndia()).map((day) => (
                    <option key={day} value={day}>
                      {formatDay(day)}
                    </option>
                  ))}
              </select>
            </Field>
          )}

          <div className="form-pair">
            <Field name="parentName" label="Parent's name" error={errors.parentName}>
              <input
                {...control("parentName")}
                autoComplete="name"
                maxLength={limits.parentName}
                onChange={(event) => set("parentName", event.target.value)}
                onBlur={onLeave("parentName")}
                required
              />
            </Field>
            <Field name="phone" label="Phone number" error={errors.phone}>
              <input
                {...control("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={limits.phone}
                onChange={(event) => set("phone", event.target.value)}
                onBlur={onLeave("phone")}
                required
              />
            </Field>
          </div>

          <div className="form-pair">
            <Field name="email" label="Email" optional error={errors.email}>
              <input
                {...control("email")}
                type="email"
                autoComplete="email"
                maxLength={limits.email}
                onChange={(event) => set("email", event.target.value)}
                onBlur={onLeave("email")}
              />
            </Field>
            <Field name="message" label="Notes" optional error={errors.message}>
              <textarea {...control("message")} rows={2} maxLength={limits.message} onChange={(event) => set("message", event.target.value)} />
            </Field>
          </div>
        </div>
      ) : (
        <div className="flow-body" key="review">
          <dl className="slip">
            {enquiryLines(enquiryOf()).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="small">
            {canSend
              ? "By submitting, you agree that ARISE may call or message you about admission."
              : "Your details are placed in a WhatsApp or email message for you to send. The school has them once you send it, and may then call or message you about admission."}{" "}
            <Link href="/privacy" className="text-link">
              How your details are used
            </Link>
          </p>
        </div>
      )}

      {/* Hidden from people; automated senders tend to fill it in. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-extra">Leave this empty</label>
        <input id="enquiry-extra" name="extra_field" tabIndex={-1} autoComplete="off" />
      </div>

      <div aria-live="polite">
        {status.state === "failed" && (
          <div ref={outcome} tabIndex={-1} className="notice notice-error" data-result="failed">
            <p className="font-bold">Your details were not sent</p>
            <p className="mt-1">
              {status.tooMany
                ? "There have been several attempts from this connection. Please send the same details on WhatsApp, or call."
                : "Something went wrong between this page and the school. Please send the same details on WhatsApp, or call."}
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

      <div className="flow-actions">
        {step === 0 ? (
          <button
            type="submit"
            className="btn btn-blue flow-main"
            disabled={!hydrated}
            // A box is checked as the reader leaves it, and its message moves the page. Staying in the
            // box until the press is over keeps this button from moving away under a finger.
            onMouseDown={(event) => event.preventDefault()}
          >
            Next: check and send
          </button>
        ) : (
          <>
            {canSend ? (
              <button type="submit" className="btn btn-primary flow-main" disabled={status.state === "sending"}>
                {status.state === "sending" ? "Sending" : "Submit"}
              </button>
            ) : (
              <>
                <button type="submit" value="whatsapp" className="btn btn-primary flow-main">
                  <WhatsAppMark />
                  Send on WhatsApp
                </button>
                <button type="submit" value="email" className="btn btn-line">
                  Send by email
                </button>
              </>
            )}
            <button type="button" className="btn btn-line" onClick={() => show(0)} disabled={status.state === "sending"}>
              Edit
            </button>
          </>
        )}
      </div>
    </form>
  );
}
