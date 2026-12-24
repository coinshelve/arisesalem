"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { enquiryGrades } from "@/content/academics";
import { school, whatsappLink } from "@/content/school";
import { arrivalRef } from "@/lib/ads";
import { admissionYear, placeChild, schoolYearLabel, stageNames, stageOfGrade } from "@/lib/classes";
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

type Values = {
  grade: string;
  parentName: string;
  phone: string;
  email: string;
  contactMethod: string;
  visitDate: string;
  visitTime: string;
  message: string;
  consent: boolean;
};

/** The steps of the form. A visit asks for a day as well; an enquiry goes straight to the details. */
type StepKey = "class" | "when" | "you" | "send";

const stepsFor = (kind: EnquiryKind): StepKey[] =>
  kind === "visit" ? ["class", "when", "you", "send"] : ["class", "you", "send"];

const stepFields: Record<StepKey, EnquiryField[]> = {
  class: ["grade"],
  when: ["visitDate", "visitTime"],
  you: ["parentName", "phone", "email", "contactMethod", "message"],
  send: ["consent"],
};

const stepNames: Record<StepKey, string> = {
  class: "Class",
  when: "Visit day",
  you: "Your details",
  send: "Check and send",
};

const stepTitles: Record<StepKey, string> = {
  class: "Which class is your child joining?",
  when: "When would you like to visit?",
  you: "How can the school reach you?",
  send: "Check and send",
};

const order: EnquiryField[] = [
  "grade",
  "visitDate",
  "visitTime",
  "parentName",
  "phone",
  "email",
  "contactMethod",
  "message",
  "consent",
];

const subscribeNever = () => () => {};

/** The class named in the address (?grade=Pre%20KG), if it is one the form offers. */
function readLinkedGrade() {
  const wanted = new URLSearchParams(window.location.search).get("grade") ?? "";
  return enquiryGrades.includes(wanted) ? wanted : "";
}

const millisecondsSince = (start: number) => Math.round(performance.now() - start);

const fieldId = (name: EnquiryField) => `enquiry-${name}`;

const mailLink = (kind: EnquiryKind, body: string) =>
  `mailto:${school.enquiries.email}?subject=${encodeURIComponent(
    kind === "visit" ? "Campus visit request" : "Admission enquiry",
  )}&body=${encodeURIComponent(body)}`;

/** "Morning", "afternoon", or "any time" for no preference. */
const timeWords = (time: string) => (time === "No preference" ? "any time" : time.toLowerCase());

const dayFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options });
const dayAt = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** "Monday, 15 December" */
const longDay = (iso: string) => dayFormat({ weekday: "long", day: "numeric", month: "long" }).format(dayAt(iso));

/** The next few days the office is open (Monday to Saturday), starting today. */
function openDays(today: string, count: number) {
  const days: string[] = [];
  for (let offset = 0; days.length < count && offset < 14; offset += 1) {
    const date = dayAt(today);
    date.setUTCDate(date.getUTCDate() + offset);
    if (date.getUTCDay() !== 0) days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

const kinds: Array<[EnquiryKind, string]> = [
  ["enquiry", "Ask about admission"],
  ["visit", "Visit the campus"],
];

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

/** A choice drawn as a block: a radio button that reads as a chip, in the colour of its stage. */
function Chip({
  name,
  value,
  checked,
  onChange,
  id,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <label className="chip">
      <input type="radio" name={name} value={value} id={id} checked={checked} onChange={onChange} />
      <span>{children ?? value}</span>
    </label>
  );
}

/**
 * The admission enquiry and the campus visit request, in a few short steps.
 *
 * It is the same form on its own pages (`variant="page"`) and in the pop-up that every link to
 * those pages opens (`variant="dialog"`, see EnquiryDialog.tsx). The pop-up also lets the visitor
 * switch between an enquiry and a visit without leaving the page they are on.
 *
 * `canSend` is true only when the site has somewhere to deliver enquiries. Otherwise the
 * form prepares a WhatsApp or email message and says clearly that nothing has been sent.
 */
export function EnquiryForm({
  kind,
  canSend,
  variant = "page",
  initialGrade,
  onKindChange,
  onClose,
  onDone,
}: {
  kind: EnquiryKind;
  canSend: boolean;
  variant?: "page" | "dialog";
  initialGrade?: string;
  onKindChange?: (kind: EnquiryKind) => void;
  onClose?: () => void;
  /** Called once the form has been sent, or handed over to WhatsApp or email */
  onDone?: () => void;
}) {
  const hydrated = useHydrated();
  const [typed, setValues] = useState<Values>({
    grade: initialGrade && enquiryGrades.includes(initialGrade) ? initialGrade : "",
    parentName: "",
    phone: "",
    email: "",
    contactMethod: contactMethods[0],
    visitDate: "",
    visitTime: "No preference",
    message: "",
    consent: false,
  });
  // The class finder links to the form page with ?grade=, so the class it found is already chosen.
  const linkedGrade = useSyncExternalStore(
    subscribeNever,
    () => (variant === "page" ? readLinkedGrade() : ""),
    () => "",
  );
  const values: Values = { ...typed, grade: typed.grade || linkedGrade };
  const [birth, setBirth] = useState("");
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<Status>({ state: "editing" });
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [focusRequest, setFocusRequest] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);
  const pendingFocus = useRef<{
    type: "heading" | "summary" | "field";
    name?: EnquiryField;
  }>({ type: "heading" });

  const steps = stepsFor(kind);
  const current = steps[Math.min(step, steps.length - 1)];
  const today = hydrated ? todayInIndia() : "";
  const startYear = admissionYear(today || todayInIndia());
  const Heading = variant === "dialog" ? "h3" : "h2";

  useEffect(() => {
    openedAt.current = performance.now();
    // In the pop-up, reading starts at the title.
    if (variant === "dialog") title.current?.focus();
  }, [variant]);

  // Move focus to whatever needs reading after a step change or a failed attempt.
  useEffect(() => {
    if (focusRequest === 0) return;
    const wanted = pendingFocus.current;
    if (wanted.type === "summary" && summary.current) summary.current.focus();
    else if (wanted.type === "field" && wanted.name) {
      const target = document.getElementById(fieldId(wanted.name));
      if (target) target.focus();
      else heading.current?.focus();
    } else heading.current?.focus();
  }, [focusRequest]);

  // The result of sending needs reading too.
  useEffect(() => {
    if (status.state === "editing" || status.state === "sending") return;
    outcome.current?.focus();
    if (status.state === "received" || status.state === "handoff") onDone?.();
    // onDone is a callback from the page; running again for a new function would announce twice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status.state]);

  const problems = order.filter((name) => errors[name]);

  const control = (name: EnquiryField) => ({
    id: fieldId(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
  });

  // A parent who arrived from an advertisement sends its name along (src/lib/ads.ts).
  const enquiryOf = (next: Values = values) => readEnquiry({ ...next, kind, ref: arrivalRef() });

  /** Checks one field as it is edited: shown at once if it is wrong, cleared the moment it is right. */
  function recheck(name: EnquiryField, next: Values, onlyIfShown: boolean) {
    if (onlyIfShown && !errors[name]) return;
    const found = validateEnquiry(enquiryOf(next), todayInIndia())[name];
    setErrors((previous) => {
      const copy = { ...previous };
      if (found) copy[name] = found;
      else delete copy[name];
      return copy;
    });
  }

  function set<K extends keyof Values>(key: K, value: Values[K], then?: "recheck") {
    const next = { ...values, [key]: value };
    setValues(next);
    if (then === "recheck") recheck(key as EnquiryField, next, true);
    else if (errors[key as EnquiryField]) recheck(key as EnquiryField, next, true);
  }

  /** Text fields are checked when the reader leaves them, once something has been typed. */
  const onLeave = (name: EnquiryField) => () => {
    if (String(values[name as keyof Values]).trim()) recheck(name, values, false);
  };

  function goTo(index: number, back = index < step) {
    pendingFocus.current = { type: "heading" };
    setDirection(back ? "back" : "forward");
    setStep(index);
    setShowSummary(false);
    setFocusRequest((n) => n + 1);
  }

  function failed(found: EnquiryErrors) {
    setErrors((previous) => ({ ...previous, ...found }));
    setShowSummary(true);
    pendingFocus.current = { type: "summary" };
    setFocusRequest((n) => n + 1);
  }

  /** Checks this step's fields and moves on. */
  function advance() {
    const all = validateEnquiry(enquiryOf(), todayInIndia());
    const here = Object.fromEntries(Object.entries(all).filter(([name]) => stepFields[current].includes(name as EnquiryField)));
    if (Object.keys(here).length > 0) {
      failed(here);
      return;
    }
    setErrors((previous) => {
      const copy = { ...previous };
      for (const name of stepFields[current]) delete copy[name];
      return copy;
    });
    const next = Math.min(step + 1, steps.length - 1);
    setFurthest((previous) => Math.max(previous, next));
    goTo(next, false);
  }

  /** From the error summary: show the step the field is on, then focus the field. */
  function goToField(name: EnquiryField) {
    const index = steps.findIndex((key) => stepFields[key].includes(name));
    if (index === -1) return;
    pendingFocus.current = { type: "field", name };
    if (index !== step) {
      setDirection(index < step ? "back" : "forward");
      setStep(index);
    }
    setFocusRequest((n) => n + 1);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (current !== "send") {
      advance();
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const extra = (event.currentTarget.elements.namedItem("extra_field") as HTMLInputElement | null)?.value ?? "";
    const enquiry = enquiryOf();
    const found = validateEnquiry(enquiry, todayInIndia());

    if (Object.keys(found).length > 0) {
      setErrors(found);
      // Back to the first step with something to put right.
      const target = steps.findIndex((key) => stepFields[key].some((name) => found[name]));
      if (target !== -1 && target !== step) {
        setDirection("back");
        setStep(target);
      }
      failed(found);
      return;
    }

    const message = enquiryMessage(enquiry);

    if (!canSend) {
      const channel = submitter?.value === "email" ? "email" : "whatsapp";
      if (channel === "email") window.location.assign(mailLink(kind, message));
      else window.open(whatsappLink(message), "_blank", "noopener");
      setStatus({ state: "handoff", channel, message });
      return;
    }

    setStatus({ state: "sending" });
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...enquiry,
          extra_field: extra,
          elapsed: millisecondsSince(openedAt.current),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const body = (await response.json().catch(() => null)) as {
        result?: string;
        errors?: EnquiryErrors;
      } | null;

      if (response.ok && body?.result === "received") {
        setStatus({ state: "received" });
      } else if (response.status === 422 && body?.errors) {
        setStatus({ state: "editing" });
        failed(body.errors);
      } else {
        setStatus({
          state: "failed",
          tooMany: response.status === 429,
          message,
        });
      }
    } catch {
      setStatus({ state: "failed", tooMany: false, message });
    }
  }

  /** A date of birth picks the class by the handbook's age rule. It is worked out here and goes nowhere. */
  const placement = hydrated && birth ? placeChild(birth, startYear, todayInIndia()) : null;

  function onBirth(value: string) {
    setBirth(value);
    if (!value) return;
    const placed = placeChild(value, startYear, todayInIndia());
    if (placed.state === "class" || placed.state === "younger") set("grade", placed.grade);
  }

  const birthNote = (() => {
    if (!placement) return "";
    if (placement.state === "invalid") return placement.text;
    const born = dayFormat({
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(dayAt(birth));
    if (placement.state === "class") {
      return `Born ${born}: ${placement.grade} from June ${placement.start}, in the ${schoolYearLabel(placement.start)} school year. It is chosen above.`;
    }
    if (placement.state === "younger") {
      return `Born ${born}: Pre KG from June ${placement.start}, once your child is three by 31 May. Pre KG is chosen above, and the office confirms the age.`;
    }
    return `Born ${born}: past Grade 12 in the ${schoolYearLabel(placement.start)} school year. The office can advise.`;
  })();

  const quickDays = hydrated ? openDays(today, 6) : [];

  const summaryFor = (key: StepKey, index: number) => {
    if (index > furthest) return "";
    if (key === "class") return values.grade || "Not chosen";
    if (key === "when")
      return values.visitDate
        ? `${dayFormat({ weekday: "short", day: "numeric", month: "short" }).format(dayAt(values.visitDate))}, ${timeWords(values.visitTime)}`
        : "Not chosen";
    if (key === "you") return values.parentName.trim() || "Not given";
    return "";
  };

  if (status.state === "received") {
    return (
      <div ref={outcome} tabIndex={-1} className="notice notice-ok flow-done" data-result="received">
        <svg className="flow-tick" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">
          <path d="M10 25l10 10 18-22" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
        </svg>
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
          {variant === "dialog" ? (
            <button type="button" className="btn btn-blue" onClick={onClose}>
              Close
            </button>
          ) : (
            <Link href="/" className="link-arrow">
              Back to the home page
            </Link>
          )}
        </p>
      </div>
    );
  }

  const last = current === "send";
  const first = step === 0;

  return (
    <div className="flow" data-variant={variant} data-step={current}>
      <div className="flow-rail">
        <div
          className="flow-progress"
          aria-hidden="true"
          style={{ "--progress": (step + 1) / steps.length } as React.CSSProperties}
        />
        <ol className="flow-steps">
          {steps.map((key, index) => (
            <li key={key} data-state={index < step ? "done" : index === step ? "now" : "next"}>
              <button
                type="button"
                className="flow-step"
                onClick={() => goTo(index)}
                disabled={!hydrated || index > furthest || index === step}
                aria-current={index === step ? "step" : undefined}
              >
                <span className="flow-step-n" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="flow-step-name">{stepNames[key]}</span>
                <span className="flow-step-value">{summaryFor(key, index)}</span>
              </button>
            </li>
          ))}
        </ol>
        {variant === "dialog" && (
          <p className="flow-direct">
            Rather speak to someone? Call{" "}
            <a href={school.enquiries.phoneHref} className="text-link">
              {school.enquiries.phoneDisplay}
            </a>
            , {school.officeHours.days}, {school.officeHours.time}.
          </p>
        )}
      </div>

      <form className="form flow-form" method="post" noValidate onSubmit={onSubmit}>
        {variant === "dialog" && (
          <h2 id="flow-title" ref={title} tabIndex={-1} className="flow-title">
            {kind === "visit" ? "Schedule a campus visit" : "Admission enquiry"}
          </h2>
        )}

        {showSummary && problems.length > 0 && (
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
                      goToField(name);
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

        <div className="flow-body" key={`${kind}-${current}`} data-direction={direction}>
          <Heading ref={heading} tabIndex={-1} className="flow-step-title">
            {stepTitles[current]}
          </Heading>

          {current === "class" && (
            <>
              {variant === "dialog" && (
                <fieldset className="field">
                  <legend>What would you like to do?</legend>
                  <div className="chip-row">
                    {kinds.map(([value, label]) => (
                      <Chip key={value} name="kind" value={value} checked={kind === value} onChange={() => onKindChange?.(value)}>
                        {label}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset className="field" aria-describedby={errors.grade ? `${fieldId("grade")}-error` : undefined}>
                <legend>Grade your child would join</legend>
                <div className="chip-sets">
                  {stageNames.map(({ key, name }) => (
                    <div key={key} className="chip-set" data-stage={key} role="group" aria-label={name}>
                      <p className="chip-stage" aria-hidden="true">
                        {name}
                      </p>
                      <div className="chip-row">
                        {enquiryGrades
                          .filter((grade) => stageOfGrade(grade) === key)
                          .map((grade) => (
                            <Chip
                              key={grade}
                              name="grade"
                              value={grade}
                              id={grade === enquiryGrades[0] ? fieldId("grade") : undefined}
                              checked={values.grade === grade}
                              onChange={() => set("grade", grade)}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
                {errors.grade && (
                  <p className="error" id={`${fieldId("grade")}-error`}>
                    {errors.grade}
                  </p>
                )}
              </fieldset>

              <div className="flow-birth">
                <label htmlFor="flow-birth">Not sure which class? Enter your child&apos;s date of birth.</label>
                <input
                  id="flow-birth"
                  className="input"
                  type="date"
                  value={birth}
                  min="2000-01-01"
                  max={today || undefined}
                  disabled={!hydrated}
                  aria-describedby="flow-birth-note"
                  onChange={(event) => onBirth(event.target.value)}
                />
                <p id="flow-birth-note" className="small text-muted" aria-live="polite">
                  {birthNote || "Worked out on this page by the handbook's age rule. The date is not sent anywhere."}
                </p>
              </div>
            </>
          )}

          {current === "when" && (
            <>
              <Field name="visitDate" label="Day you would like to visit" error={errors.visitDate}>
                {quickDays.length > 0 && (
                  <div className="chip-row" role="group" aria-label="The next open days">
                    {quickDays.map((day) => (
                      <button
                        key={day}
                        type="button"
                        className="chip chip-day"
                        aria-pressed={values.visitDate === day}
                        onClick={() => set("visitDate", day)}
                      >
                        <span className="sr-only">{longDay(day)}</span>
                        <span className="chip-day-week" aria-hidden="true">
                          {dayFormat({ weekday: "short" }).format(dayAt(day))}
                        </span>
                        <span className="chip-day-number" aria-hidden="true">
                          {dayFormat({ day: "numeric" }).format(dayAt(day))}
                        </span>
                        <span className="chip-day-month" aria-hidden="true">
                          {dayFormat({ month: "short" }).format(dayAt(day))}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                <input
                  {...control("visitDate")}
                  className="input"
                  type="date"
                  value={values.visitDate}
                  onChange={(event) => set("visitDate", event.target.value)}
                  min={today || undefined}
                  max={today ? latestVisitDate(today) : undefined}
                  required
                />
                <p className="hint">
                  Visits are from Monday to Saturday ({school.officeHours.time}
                  ). Each is confirmed once the office has replied.
                </p>
              </Field>

              <fieldset className="field" aria-describedby={errors.visitTime ? `${fieldId("visitTime")}-error` : undefined}>
                <legend>Time of day</legend>
                <div className="chip-row">
                  {visitTimes.map((time, index) => (
                    <Chip
                      key={time}
                      name="visitTime"
                      value={time}
                      id={index === 0 ? fieldId("visitTime") : undefined}
                      checked={values.visitTime === time}
                      onChange={() => set("visitTime", time)}
                    />
                  ))}
                </div>
                {errors.visitTime && (
                  <p className="error" id={`${fieldId("visitTime")}-error`}>
                    {errors.visitTime}
                  </p>
                )}
              </fieldset>
            </>
          )}

          {current === "you" && (
            <>
              <Field name="parentName" label="Parent or guardian name" error={errors.parentName}>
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
              </Field>

              <div className="form-pair">
                <Field name="phone" label="Phone number" error={errors.phone}>
                  <input
                    {...control("phone")}
                    className="input"
                    type="tel"
                    autoComplete="tel"
                    maxLength={limits.phone}
                    value={values.phone}
                    onChange={(event) => set("phone", event.target.value)}
                    onBlur={onLeave("phone")}
                    required
                  />
                </Field>
                <Field name="email" label="Email" optional error={errors.email}>
                  <input
                    {...control("email")}
                    className="input"
                    type="email"
                    autoComplete="email"
                    maxLength={limits.email}
                    value={values.email}
                    onChange={(event) => set("email", event.target.value)}
                    onBlur={onLeave("email")}
                  />
                </Field>
              </div>

              <fieldset
                className="field"
                aria-describedby={errors.contactMethod ? `${fieldId("contactMethod")}-error` : undefined}
              >
                <legend>How should the school contact you?</legend>
                <div className="chip-row">
                  {contactMethods.map((method, index) => (
                    <Chip
                      key={method}
                      name="contactMethod"
                      value={method}
                      id={index === 0 ? fieldId("contactMethod") : undefined}
                      checked={values.contactMethod === method}
                      onChange={() => set("contactMethod", method, "recheck")}
                    />
                  ))}
                </div>
                {errors.contactMethod && (
                  <p className="error" id={`${fieldId("contactMethod")}-error`}>
                    {errors.contactMethod}
                  </p>
                )}
              </fieldset>
              {errors.email && values.contactMethod !== "Email" && null}

              <Field
                name="message"
                label={kind === "visit" ? "Anything you would like to see or ask" : "Your question"}
                optional
                error={errors.message}
              >
                <textarea
                  {...control("message")}
                  className="input"
                  maxLength={limits.message}
                  value={values.message}
                  onChange={(event) => set("message", event.target.value)}
                />
              </Field>
            </>
          )}

          {current === "send" && (
            <>
              <dl className="flow-summary">
                <SummaryRow label="Class" value={values.grade} onChange={() => goTo(steps.indexOf("class"))} />
                {kind === "visit" && (
                  <SummaryRow
                    label="Visit"
                    value={`${values.visitDate ? longDay(values.visitDate) : ""}, ${timeWords(values.visitTime)}`}
                    onChange={() => goTo(steps.indexOf("when"))}
                  />
                )}
                <SummaryRow label="Name" value={values.parentName} onChange={() => goTo(steps.indexOf("you"))} />
                <SummaryRow label="Phone" value={values.phone} onChange={() => goTo(steps.indexOf("you"))} />
                {values.email && <SummaryRow label="Email" value={values.email} onChange={() => goTo(steps.indexOf("you"))} />}
                <SummaryRow label="Contact by" value={values.contactMethod} onChange={() => goTo(steps.indexOf("you"))} />
              </dl>

              <div className="field">
                <label className="choice font-normal">
                  <input
                    type="checkbox"
                    {...control("consent")}
                    checked={values.consent}
                    onChange={(event) => set("consent", event.target.checked)}
                    required
                  />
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

              <div className="flow-preview">
                <p className="flow-preview-label">The message the school will read</p>

                <pre className="flow-preview-text">{enquiryMessage(enquiryOf())}</pre>
              </div>

              {!canSend && (
                <p className="small text-muted">
                  This website does not send the form itself. Your details are placed in a WhatsApp or email message for you to
                  check and send.
                </p>
              )}
            </>
          )}
        </div>

        {/* Hidden from people; automated senders tend to fill it in. */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="enquiry-extra">Leave this empty</label>
          <input id="enquiry-extra" name="extra_field" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="actions flow-actions">
          {!first && (
            <button type="button" className="btn btn-line" onClick={() => goTo(step - 1)} disabled={!hydrated}>
              Back
            </button>
          )}
          {!last && (
            <button type="submit" className="btn btn-blue" disabled={!hydrated}>
              Continue
            </button>
          )}
          {last && canSend && (
            <button type="submit" className="btn btn-blue" disabled={!hydrated || status.state === "sending"}>
              {status.state === "sending" ? "Sending" : kind === "visit" ? "Request visit" : "Send enquiry"}
            </button>
          )}
          {last && !canSend && (
            <>
              <button type="submit" value="whatsapp" className="btn btn-blue" disabled={!hydrated}>
                Continue on WhatsApp
              </button>
              <button type="submit" value="email" className="btn btn-line" disabled={!hydrated}>
                Continue by email
              </button>
            </>
          )}
        </div>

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
                    this WhatsApp link
                    <span className="sr-only"> (opens in a new tab)</span>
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
    </div>
  );
}

function SummaryRow({ label, value, onChange }: { label: string; value: string; onChange: () => void }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
      <dd className="flow-change">
        <button type="button" className="text-link" onClick={onChange} aria-label={`Change ${label.toLowerCase()}`}>
          Change
        </button>
      </dd>
    </div>
  );
}
