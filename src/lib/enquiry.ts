/**
 * Rules for the admission enquiry and the visit request.
 * Used by the form in the browser and again by /api/enquiry on the server.
 * Only what the school needs to ring back is asked for: nothing that identifies the child.
 */
import { enquiryGrades } from "@/content/academics";

/** A parent may not know the grade yet, so the list ends with this. */
export const unsureGrade = "Not sure yet";
export const gradeChoices: string[] = [...enquiryGrades, unsureGrade];

/** The first choice in the list of days, for a parent with no day in mind. */
export const anyDay = "Any day";

/** What the school has promised a parent who sends the form, in its own words. */
export const thanks = "Thanks, we'll call you within 1 hour during school hours.";

export type EnquiryKind = "enquiry" | "visit";

export type Enquiry = {
  kind: EnquiryKind;
  grade: string;
  /** For a visit: a day as YYYY-MM-DD, or "Any day". Empty for an enquiry. */
  visitDate: string;
  parentName: string;
  phone: string;
  email: string;
  message: string;
  /** Sending the form is the parent's agreement to be contacted; the line above the button says so. */
  consent: boolean;
  /** The advertisement the parent arrived from, if the link named one (src/lib/ads.ts). */
  ref: string;
};

export type EnquiryField = Exclude<keyof Enquiry, "kind">;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const limits = { parentName: 80, phone: 20, email: 120, message: 1000 } as const;

/**
 * The server refuses a form sent sooner than this after it opened, which is how automated senders
 * tend to behave. A short form filled by a phone's autofill can be that quick too, so the form
 * waits out the rest before sending (components/EnquiryForm.tsx).
 */
export const minFillMs = 3000;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** A campaign reference keeps only letters, digits and a few separators, so it is safe to show and to send on. */
export const refText = (value: unknown) =>
  typeof value === "string"
    ? value
        .replace(/[^A-Za-z0-9 _.+/-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80)
        .trim()
    : "";

/** Turns untrusted input into a clean object. Unknown properties are dropped. */
export function readEnquiry(raw: unknown): Enquiry {
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kind: EnquiryKind = data.kind === "visit" ? "visit" : "enquiry";
  return {
    kind,
    grade: text(data.grade, 20),
    visitDate: kind === "visit" ? text(data.visitDate, 10) || anyDay : "",
    parentName: text(data.parentName, limits.parentName),
    phone: text(data.phone, limits.phone),
    email: text(data.email, limits.email),
    message: text(data.message, limits.message),
    consent: data.consent === true,
    ref: refText(data.ref),
  };
}

/** Today's date in India, as YYYY-MM-DD. */
export function todayInIndia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Visits can be requested up to six months ahead. */
export function latestVisitDate(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + 6);
  return date.toISOString().slice(0, 10);
}

/** The next days a visit can be on, Monday to Saturday, starting tomorrow so the office has time to ring first. */
export function visitDays(today: string, count = 12) {
  const days: string[] = [];
  const date = new Date(`${today}T00:00:00Z`);
  while (days.length < count) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() !== 0) days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

export function validateEnquiry(enquiry: Enquiry, today: string): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (!gradeChoices.includes(enquiry.grade)) errors.grade = `Choose a grade, or "${unsureGrade}".`;

  if (enquiry.kind === "visit" && enquiry.visitDate !== anyDay) {
    const date = new Date(`${enquiry.visitDate}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(enquiry.visitDate) || Number.isNaN(date.getTime())) {
      errors.visitDate = "Choose a day from the list.";
    } else if (enquiry.visitDate < today) {
      errors.visitDate = "Choose today or a later day.";
    } else if (enquiry.visitDate > latestVisitDate(today)) {
      errors.visitDate = "Choose a day within the next six months.";
    } else if (date.getUTCDay() === 0) {
      errors.visitDate = "The office is closed on Sundays. Choose Monday to Saturday.";
    }
  }

  if (enquiry.parentName.length < 2) errors.parentName = "Enter your name.";

  const digits = enquiry.phone.replace(/[\s\-().]/g, "");
  if (!digits) errors.phone = "Enter your phone number.";
  else if (!/^\+?\d{10,14}$/.test(digits)) errors.phone = "Enter a phone number with at least 10 digits, for example 98765 43210.";

  if (enquiry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(enquiry.email)) {
    errors.email = "Check the email address, or leave it empty.";
  }

  if (!enquiry.consent) errors.consent = "The school needs your agreement to call you.";

  return errors;
}

/** The kind of request, as the form's list and the review say it. */
export const kindNames: Record<EnquiryKind, string> = {
  enquiry: "Admission enquiry",
  visit: "Campus visit",
};

/** Everything the parent filled in, one line each: the review, the email and the WhatsApp message all read from here. */
export function enquiryLines(enquiry: Enquiry): Array<[label: string, value: string]> {
  const lines: Array<[string, string]> = [
    ["Request", kindNames[enquiry.kind]],
    ["Grade", enquiry.grade],
    ["Preferred day", enquiry.kind === "visit" ? formatDay(enquiry.visitDate) : ""],
    ["Name", enquiry.parentName],
    ["Phone", enquiry.phone],
    ["Email", enquiry.email],
    ["Notes", enquiry.message],
    ["Advertisement", enquiry.ref],
  ];
  return lines.filter(([, value]) => value);
}

/** The message for WhatsApp, and the body of the email to the school. */
export function enquiryMessage(enquiry: Enquiry) {
  const opening = enquiry.kind === "visit" ? "Hello, I would like to visit ARISE." : "Hello, I have an admission enquiry for ARISE.";
  const details = enquiryLines(enquiry)
    .filter(([label]) => label !== "Request" && label !== "Advertisement")
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
  return [opening, details, enquiry.ref && `Ref: ${enquiry.ref}`].filter(Boolean).join("\n\n");
}

/** "Wednesday, 30 December 2026", or the words given if they are not a date ("Any day"). */
export function formatDay(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (!isoDate || Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
