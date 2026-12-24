/**
 * Rules for the admission enquiry, the visit request and the call-back request.
 * Used by the forms in the browser and again by /api/enquiry on the server.
 * Only what is needed to reply is collected: nothing that identifies the child.
 */
import { enquiryGrades } from "@/content/academics";

export const contactMethods = ["Phone call", "WhatsApp", "Email"] as const;
export const visitTimes = ["Morning", "Afternoon", "No preference"] as const;
/** When a parent who asks for a call back would like the office to ring. */
export const callTimes = ["Any time", "Morning", "Afternoon"] as const;
/** A parent asking for a call may not know the class yet, so the call-back form offers this too. */
export const unsureGrade = "Not sure yet";

/** An enquiry and a visit use the guided form; a call back is the short form on the Admissions page. */
export type EnquiryKind = "enquiry" | "visit" | "callback";

export type Enquiry = {
  kind: EnquiryKind;
  parentName: string;
  phone: string;
  email: string;
  grade: string;
  contactMethod: string;
  visitDate: string;
  visitTime: string;
  /** For a call back: the time of day to ring. */
  callTime: string;
  message: string;
  consent: boolean;
  /** The advertisement the parent arrived from, if the link named one (src/lib/ads.ts). */
  ref: string;
};

export type EnquiryField = Exclude<keyof Enquiry, "kind">;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const limits = { parentName: 80, phone: 20, email: 120, message: 1000 } as const;

/**
 * The server refuses a form sent sooner than this after the page opened, which is how automated
 * senders tend to behave. A short form filled by a phone's autofill can be that quick too, so
 * the call-back form waits out the rest before sending (components/admissions/CallBackForm.tsx).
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
  const kind: EnquiryKind = data.kind === "visit" ? "visit" : data.kind === "callback" ? "callback" : "enquiry";
  return {
    kind,
    parentName: text(data.parentName, limits.parentName),
    phone: text(data.phone, limits.phone),
    email: text(data.email, limits.email),
    grade: text(data.grade, 20),
    // Someone who asks for a call back has already said how to be reached.
    contactMethod: kind === "callback" ? contactMethods[0] : text(data.contactMethod, 20),
    visitDate: kind === "visit" ? text(data.visitDate, 10) : "",
    visitTime: kind === "visit" ? text(data.visitTime, 20) : "",
    callTime: kind === "callback" ? text(data.callTime, 20) || callTimes[0] : "",
    message: text(data.message, limits.message),
    consent: data.consent === true || data.consent === "on",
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

export function validateEnquiry(enquiry: Enquiry, today: string): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (enquiry.parentName.length < 2) errors.parentName = "Enter your name.";

  const digits = enquiry.phone.replace(/[\s\-().]/g, "");
  if (!digits) errors.phone = "Enter a phone number the school can reach you on.";
  else if (!/^\+?\d{10,14}$/.test(digits)) errors.phone = "Enter a phone number with at least 10 digits, for example 98765 43210.";

  if (enquiry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(enquiry.email)) {
    errors.email = "Check the email address. It should look like name@example.com.";
  } else if (!enquiry.email && enquiry.contactMethod === "Email") {
    errors.email = "Enter an email address, or choose another way to be contacted.";
  }

  if (enquiry.kind === "callback") {
    if (enquiry.grade !== unsureGrade && !enquiryGrades.includes(enquiry.grade)) {
      errors.grade = `Choose your child's class, or "${unsureGrade}".`;
    }
    if (!(callTimes as readonly string[]).includes(enquiry.callTime)) errors.callTime = "Choose a time of day for the call.";
  } else if (!enquiryGrades.includes(enquiry.grade)) {
    errors.grade = "Choose the grade you are asking about.";
  }

  if (!(contactMethods as readonly string[]).includes(enquiry.contactMethod)) {
    errors.contactMethod = "Choose how the school should contact you.";
  }

  if (enquiry.kind === "visit") {
    const date = new Date(`${enquiry.visitDate}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(enquiry.visitDate) || Number.isNaN(date.getTime())) {
      errors.visitDate = "Choose the day you would like to visit.";
    } else if (enquiry.visitDate < today) {
      errors.visitDate = "Choose today or a later day.";
    } else if (enquiry.visitDate > latestVisitDate(today)) {
      errors.visitDate = "Choose a day within the next six months.";
    } else if (date.getUTCDay() === 0) {
      errors.visitDate = "The office is closed on Sundays. Choose Monday to Saturday.";
    }
    if (enquiry.visitTime && !(visitTimes as readonly string[]).includes(enquiry.visitTime)) {
      errors.visitTime = "Choose a time of day.";
    }
  }

  if (!enquiry.consent) errors.consent = "Tick the box so the school may use these details to reply.";

  return errors;
}

/** The message offered for WhatsApp or email when the website cannot send it itself. */
export function enquiryMessage(enquiry: Enquiry) {
  const opening =
    enquiry.kind === "visit"
      ? "Hello, I would like to visit ARISE."
      : enquiry.kind === "callback"
        ? "Hello, please call me back about admission to ARISE."
        : "Hello, I have an admission enquiry for ARISE.";
  const details = [
    `Name: ${enquiry.parentName}`,
    `Phone: ${enquiry.phone}`,
    enquiry.email && `Email: ${enquiry.email}`,
    `Grade: ${enquiry.grade}`,
    enquiry.kind === "callback" ? `Best time to call: ${enquiry.callTime}` : `Please contact me by: ${enquiry.contactMethod}`,
    enquiry.visitDate && `Preferred day: ${formatDay(enquiry.visitDate)}`,
    enquiry.visitTime && `Preferred time: ${enquiry.visitTime}`,
  ];
  return [opening, details.filter(Boolean).join("\n"), enquiry.message, enquiry.ref && `Ref: ${enquiry.ref}`]
    .filter(Boolean)
    .join("\n\n");
}

export function formatDay(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
