"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { useSchool } from "@/components/SchoolProvider";
import { WhatsAppMark } from "@/components/WhatsAppLink";
import { arrivalRef, note } from "@/lib/ads";
import {
  enquiryFields,
  enquiryMessage,
  gradeChoices,
  limits,
  minFillMs,
  promiseMinutes,
  readEnquiry,
  thanks,
  validateEnquiry,
  type Enquiry,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryKind,
  type Via,
} from "@/lib/enquiry";
import { external } from "@/lib/links";
import { callDue, dueText } from "@/lib/office";
import { whatsappLink } from "@/lib/settings";
import { useHydrated } from "@/lib/useHydrated";
import { useMinute } from "@/lib/useMinute";

type Status =
  | { state: "editing" }
  | { state: "sending" }
  | { state: "received"; message: string; by: string }
  | { state: "failed"; tooMany: boolean }
  /** WhatsApp is open with the message. `reached` once the school's own copy is confirmed. */
  | { state: "opened"; message: string; by: string; reached: boolean };

type Values = Record<EnquiryField, string>;

const empty: Values = { grade: "", parentName: "", phone: "", email: "" };

const subscribeNever = () => () => {};

/** The grade named in the address (?grade=Pre%20KG), if it is one the form offers. */
function readLinkedGrade() {
  const wanted = new URLSearchParams(window.location.search).get("grade") ?? "";
  return gradeChoices.includes(wanted) ? wanted : "";
}

/** Read outside the component: a clock is not something a render may depend on. */
const clock = () => performance.now();
const timeNow = () => Date.now();

const fieldId = (name: EnquiryField) => `enquiry-${name}`;

function Field({ name, label, error, children }: { name: EnquiryField; label: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={fieldId(name)}>{label}</label>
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
 * The admission enquiry and the campus visit request: one step, four boxes, two ways to send.
 *
 *  - Submit gives the details to the school (its admin panel, inbox and WhatsApp number, whichever
 *    are set up: src/lib/deliver.ts), and the parent is thanked only once that is confirmed.
 *  - Send on WhatsApp opens WhatsApp with every detail already written. The school is given the
 *    same details quietly alongside, so a message that is never sent still reaches the office.
 *
 * It is the same form on its own pages (`variant="page"`) and in the pop-up that every link to
 * those pages opens (`variant="dialog"`, see EnquiryDialog.tsx).
 *
 * `canSend` is false when the site has nowhere to deliver a request. Then there is no Submit
 * button to press in vain: WhatsApp is the way, and the form says so.
 */
export function EnquiryForm({
  kind,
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
  const minute = useMinute();
  const { reach, closed } = useSchool();
  const [typed, setValues] = useState<Values>({
    ...empty,
    grade: initialGrade && gradeChoices.includes(initialGrade) ? initialGrade : "",
  });
  // A link to the form page can name the grade, so it is already chosen.
  const linkedGrade = useSyncExternalStore(
    subscribeNever,
    () => (variant === "page" ? readLinkedGrade() : ""),
    () => "",
  );
  const values: Values = { ...typed, grade: typed.grade || linkedGrade };
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ state: "editing" });
  const [wrong, setWrong] = useState({ field: null as EnquiryField | null, turn: 0 });
  const outcome = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);

  // Opened again, the form changes only what the link names, and a request already sent makes way
  // for the next one. The name and the number stay, so nobody types them twice.
  const [answered, setAnswered] = useState(asked);
  if (asked !== answered) {
    setAnswered(asked);
    setErrors({});
    if (initialGrade && gradeChoices.includes(initialGrade)) setValues({ ...typed, grade: initialGrade });
    if (status.state !== "sending") setStatus({ state: "editing" });
  }

  useEffect(() => {
    openedAt.current = clock();
    // In the pop-up, reading starts at the title.
    if (variant === "dialog") heading.current?.focus();
  }, [variant]);

  // The first box to put right takes the focus, with its message read out.
  useEffect(() => {
    if (wrong.field) document.getElementById(fieldId(wrong.field))?.focus();
  }, [wrong]);

  // The result of sending needs reading too.
  const finished = status.state === "received" || status.state === "opened" || status.state === "failed" ? status.state : "";
  useEffect(() => {
    if (finished) outcome.current?.focus();
  }, [finished]);

  /** When the promised call is due if this is sent now, in office hours: "by 9.45 am tomorrow". */
  const callBy = (at: number) => dueText(callDue(at, reach.hours, closed, promiseMinutes), at);

  const control = (name: EnquiryField) => ({
    id: fieldId(name),
    name,
    className: "input",
    value: values[name],
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
  });

  // A parent who arrived from an advertisement sends its name along (src/lib/ads.ts).
  const enquiryOf = (next: Values, via: Via = "form"): Enquiry =>
    readEnquiry({ ...next, kind, via, ref: hydrated ? arrivalRef() : "", page: hydrated ? window.location.pathname : "" });

  /** Checks one box again: a message goes the moment its answer is right. */
  function recheck(name: EnquiryField, next: Values) {
    const found = validateEnquiry(enquiryOf(next))[name];
    setErrors((previous) => {
      const copy = { ...previous };
      if (found) copy[name] = found;
      else delete copy[name];
      return copy;
    });
  }

  function set(name: EnquiryField, value: string) {
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) recheck(name, next);
  }

  /** A box is checked when the reader leaves it, once something has been typed. */
  const onLeave = (name: EnquiryField) => () => {
    if (values[name].trim()) recheck(name, values);
  };

  function refuse(found: EnquiryErrors) {
    setErrors(found);
    setStatus({ state: "editing" });
    setWrong({ field: enquiryFields.find((name) => found[name]) ?? null, turn: wrong.turn + 1 });
  }

  /** Gives the details to the school. Resolves to what became of them. */
  async function give(enquiry: Enquiry, extra: string) {
    // A phone's autofill can finish the form faster than the server believes a person can, so a
    // quick sender waits out the difference here.
    const early = minFillMs[enquiry.via] + 200 - (clock() - openedAt.current);
    if (early > 0) await new Promise((resolve) => setTimeout(resolve, early));
    const response = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, extra_field: extra, elapsed: Math.round(clock() - openedAt.current) }),
      // Carries on if the phone switches to WhatsApp meanwhile.
      keepalive: true,
      signal: AbortSignal.timeout(20000),
    });
    const body = (await response.json().catch(() => null)) as { result?: string; errors?: EnquiryErrors } | null;
    return { received: response.ok && body?.result === "received", errors: response.status === 422 ? body?.errors : undefined, tooMany: response.status === 429 };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const extra = (event.currentTarget.elements.namedItem("extra_field") as HTMLInputElement | null)?.value ?? "";
    const via: Via = submitter?.value === "whatsapp" || !canSend ? "whatsapp" : "form";
    const enquiry = enquiryOf(values, via);
    const found = validateEnquiry(enquiry);
    if (Object.keys(found).length > 0) {
      refuse(found);
      return;
    }
    setErrors({});
    const message = enquiryMessage(enquiry);
    const by = callBy(timeNow());
    const about = { kind, grade: enquiry.grade };

    if (via === "whatsapp") {
      // At once, while this is still the parent's own press: a browser blocks a later one.
      window.open(whatsappLink(reach.whatsapp.number, message), "_blank", "noopener");
      note("enquiry_whatsapp", about);
      setStatus({ state: "opened", message, by, reached: false });
      if (!canSend) return;
      try {
        if ((await give(enquiry, extra)).received) {
          setStatus((now) => (now.state === "opened" ? { ...now, reached: true } : now));
        }
      } catch {
        /* the message in WhatsApp still carries everything, and the page says to send it */
      }
      return;
    }

    setStatus({ state: "sending" });
    try {
      const answer = await give(enquiry, extra);
      if (answer.received) {
        note("enquiry_sent", about);
        setStatus({ state: "received", message, by });
      } else if (answer.errors) {
        refuse(answer.errors);
      } else {
        setStatus({ state: "failed", tooMany: answer.tooMany });
      }
    } catch {
      setStatus({ state: "failed", tooMany: false });
    }
  }

  const title = kind === "visit" ? "Schedule a visit" : "Send an enquiry";
  // On a page of its own the form stands under that page's heading, which says the same.
  const titleClass = variant === "page" ? "flow-title sr-only" : "flow-title";

  const leave =
    variant === "dialog" ? (
      <button type="button" className="btn btn-line" onClick={onClose}>
        Done
      </button>
    ) : (
      <Link href="/" className="btn btn-line">
        Home page
      </Link>
    );

  if (status.state === "received") {
    return (
      <div ref={outcome} tabIndex={-1} className="flow flow-done" data-variant={variant} data-result="received">
        <Tick />
        <p className="flow-thanks">{thanks}</p>
        <p className="flow-by">
          That is <strong>{status.by}</strong>.
        </p>
        <div className="flow-done-actions">
          <a
            href={whatsappLink(reach.whatsapp.number, status.message)}
            className="btn btn-green"
            {...external}
            onClick={() => note("whatsapp_click", { place: "thank-you" })}
          >
            <WhatsAppMark />
            Send it on WhatsApp too
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {leave}
        </div>
      </div>
    );
  }

  if (status.state === "opened") {
    return (
      <div ref={outcome} tabIndex={-1} className="flow flow-done" data-variant={variant} data-result={status.reached ? "opened-received" : "opened"}>
        {status.reached && <Tick />}
        <p className="flow-thanks">{status.reached ? thanks : "Your message is ready in WhatsApp."}</p>
        <p className="flow-by" aria-live="polite">
          {status.reached ? "The school has your details. In WhatsApp, press send to start the chat as well." : "Press send there, and the school has your details."}
        </p>
        <div className="flow-done-actions">
          <a href={whatsappLink(reach.whatsapp.number, status.message)} className="btn btn-green" {...external}>
            <WhatsAppMark />
            Open WhatsApp again
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {leave}
        </div>
      </div>
    );
  }

  const sending = status.state === "sending";

  return (
    <form className="flow" data-variant={variant} method="post" noValidate onSubmit={onSubmit}>
      <div className="flow-head">
        <h2 id="flow-title" ref={heading} tabIndex={-1} className={titleClass}>
          {title}
        </h2>
        <p className="flow-promise" data-ready={minute === null ? undefined : ""}>
          {kind === "visit" ? "We call you to fix the day" : "We call you"}{" "}
          <strong>{minute === null ? "within 1 hour, in school hours" : callBy(minute)}</strong>
        </p>
      </div>

      <noscript>
        <p className="notice">
          This form needs JavaScript. Please call or WhatsApp {reach.phone.display}, or write to {reach.email}.
        </p>
      </noscript>

      <div className="flow-body">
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
        <Field
          name="email"
          label={
            <>
              Email <span className="field-optional">(optional)</span>
            </>
          }
          error={errors.email}
        >
          <input
            {...control("email")}
            type="email"
            autoComplete="email"
            maxLength={limits.email}
            onChange={(event) => set("email", event.target.value)}
            onBlur={onLeave("email")}
          />
        </Field>
      </div>

      {/* Hidden from people; automated senders tend to fill it in. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-extra">Leave this empty</label>
        <input id="enquiry-extra" name="extra_field" tabIndex={-1} autoComplete="off" />
      </div>

      <div aria-live="polite">
        {status.state === "failed" && (
          <div ref={outcome} tabIndex={-1} className="notice notice-error" data-result="failed">
            <p>
              <strong>Your details were not sent.</strong>{" "}
              {status.tooMany ? "There have been several attempts from this connection. " : ""}Press Send on WhatsApp instead, or call{" "}
              <a href={reach.phone.href} className="text-link">
                {reach.phone.display}
              </a>
              .
            </p>
          </div>
        )}
      </div>

      {/*
        A box is checked as the reader leaves it, and its message moves the page. Staying in the box
        until the press is over keeps these buttons from moving away under a finger.
      */}
      <div className="send" data-ways={canSend ? 2 : 1} onMouseDown={(event) => event.preventDefault()}>
        {canSend && (
          <button type="submit" value="form" className="send-way" data-way="submit" disabled={!hydrated || sending}>
            <span className="send-name">{sending ? "Sending" : "Submit"}</span>
            <span className="send-note">The school calls you</span>
          </button>
        )}
        <button type="submit" value="whatsapp" className="send-way" data-way="whatsapp" disabled={!hydrated || sending}>
          <span className="send-name">
            <WhatsAppMark size={24} />
            {canSend ? "WhatsApp" : "Send on WhatsApp"}
          </span>
          <span className="send-note">Opens with your details written</span>
        </button>
      </div>

      <p className="flow-privacy">
        {canSend
          ? "Both buttons give these details to the school, so it can call or message you about admission."
          : "The school has your details once you press send in WhatsApp."}{" "}
        <Link href="/privacy" className="text-link">
          Privacy
        </Link>
      </p>
    </form>
  );
}

function Tick() {
  return (
    <svg className="flow-tick" viewBox="0 0 48 48" width="64" height="64" aria-hidden="true" focusable="false">
      <path d="M10 25l10 10 18-22" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
    </svg>
  );
}
