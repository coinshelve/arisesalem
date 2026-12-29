/**
 * Rules for the admission enquiry and the visit request: one step, four boxes, one of them
 * optional. Used by the form in the browser and again by /api/enquiry on the server.
 * Only what the school needs to ring back is asked for: nothing that identifies the child.
 */
import { enquiryGrades } from "@/content/academics";

/** A parent may not know the grade yet, so the list ends with this. */
export const unsureGrade = "Not sure yet";
export const gradeChoices: string[] = [...enquiryGrades, unsureGrade];

/** What the school has promised a parent who sends the form, in its own words. */
export const thanks = "Thanks, we'll call you within 1 hour during school hours.";
/** The same promise in minutes of office time, for the admin panel's clock. */
export const promiseMinutes = 60;

export type EnquiryKind = "enquiry" | "visit";
/** Which of the two buttons the parent pressed. */
export type Via = "form" | "whatsapp";

export type Enquiry = {
  kind: EnquiryKind;
  via: Via;
  grade: string;
  parentName: string;
  phone: string;
  email: string;
  /** The advertisement the parent arrived from, if the link named one (src/lib/ads.ts). */
  ref: string;
  /** The page they were reading, such as /academics/primary. */
  page: string;
};

export type EnquiryField = "grade" | "parentName" | "phone" | "email";
export const enquiryFields: EnquiryField[] = ["grade", "parentName", "phone", "email"];
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const limits = { parentName: 80, phone: 20, email: 120 } as const;

/**
 * The server refuses a form sent sooner than this after it opened, which is how automated senders
 * tend to behave. A form this short can be filled that quickly by a phone's autofill too, so
 * after Submit the form waits out the rest before sending (components/EnquiryForm.tsx). WhatsApp
 * opens at once, so there the server asks for less.
 */
export const minFillMs: Record<Via, number> = { form: 3000, whatsapp: 1000 };

const text = (value: unknown, max: number) =>
  typeof value === "string"
    ? value
        .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ")
        .trim()
        .slice(0, max)
    : "";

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
  const page = text(data.page, 80);
  return {
    kind: data.kind === "visit" ? "visit" : "enquiry",
    via: data.via === "whatsapp" ? "whatsapp" : "form",
    grade: text(data.grade, 20),
    parentName: text(data.parentName, limits.parentName),
    phone: text(data.phone, limits.phone),
    email: text(data.email, limits.email),
    ref: refText(data.ref),
    page: /^\/[a-z0-9/-]*$/.test(page) ? page : "",
  };
}

/** Today's date in India, as YYYY-MM-DD. */
export function todayInIndia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function validateEnquiry(enquiry: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (!gradeChoices.includes(enquiry.grade)) errors.grade = `Choose a grade, or "${unsureGrade}".`;

  if (enquiry.parentName.length < 2) errors.parentName = "Enter your name.";

  const digits = enquiry.phone.replace(/[\s\-().]/g, "");
  if (!digits) errors.phone = "Enter your phone number.";
  else if (!/^\+?\d{10,14}$/.test(digits)) errors.phone = "Enter all 10 digits, for example 98765 43210.";

  if (enquiry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(enquiry.email)) {
    errors.email = "Check the email address, or leave it empty.";
  }

  return errors;
}

/** The kind of request, as the email, the WhatsApp message and the admin panel say it. */
export const kindNames: Record<EnquiryKind, string> = {
  enquiry: "Admission enquiry",
  visit: "Campus visit",
};

/** The message for WhatsApp, and the body of the email to the school: everything the parent filled in. */
export function enquiryMessage(enquiry: Enquiry) {
  const opening = enquiry.kind === "visit" ? "Hello, I would like to visit ARISE." : "Hello, I have an admission enquiry for ARISE.";
  const details = [
    ["Grade", enquiry.grade],
    ["Name", enquiry.parentName],
    ["Phone", enquiry.phone],
    ["Email", enquiry.email],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
  return [opening, details, enquiry.ref && `Ref: ${enquiry.ref}`].filter(Boolean).join("\n\n");
}
