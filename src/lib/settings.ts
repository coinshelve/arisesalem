/**
 * What the school can change about itself in the admin panel: how to reach it, the people who
 * lead it, the two figures under the admissions banner, the board results and the school year
 * being admitted to.
 *
 * Until something is saved, every value is the one in src/content. Whatever is stored or typed
 * is cleaned here (readSettings never throws), and what the panel refuses is decided here too.
 */
import { admissionStats } from "@/content/admissions";
import { classTenResults, classTwelveResults } from "@/content/disclosure";
import { leadership } from "@/content/people";
import { school } from "@/content/school";
import { clockLabel } from "@/content/schoolDay";
import { admissionYear } from "@/lib/classes";

/* ------------------------------------------------------------------- shapes */

/**
 * A photograph uploaded in the panel. `file` is its name under /photos; `small` is the same
 * photograph made for phones and for the picture a shared link shows, always a JPEG.
 */
export type Upload = { file: string; width: number; height: number; small?: string };
/** How wide the small one is, when the photograph itself is wider. */
export const smallWidth = 800;

export type Contact = {
  /** Numbers as people read them: "+91 91500 97980" */
  phone: string;
  whatsapp: string;
  email: string;
  officePhones: string[];
  officeEmail: string;
  careersEmail: string;
  /** The last working day of the week: 5 for Friday, 6 for Saturday. The first is always Monday. */
  lastDay: 5 | 6;
  /** Office hours on the 24-hour clock: "08:45" */
  opens: string;
  closes: string;
};

export type Person = { id: string; name: string; role: string; qualifications: string; photo: Upload | null };
export type Figure = { figure: string; label: string };
/** One year of one board examination. Both numbers empty: no candidates that year. */
export type Result = { exam: "Class 10" | "Class 12"; year: string; registered: number | null; passed: number | null };

export type Settings = {
  contact: Contact;
  people: Person[];
  figures: [Figure, Figure];
  /** Newest first, Class 10 before Class 12 */
  results: Result[];
  /** The June the year being admitted to starts in, set by hand, or null to follow the date. */
  admissionStart: number | null;
};

export const settingsLimits = {
  name: 60,
  role: 40,
  qualifications: 120,
  people: 12,
  figure: 8,
  figureLabel: 40,
  phones: 4,
  results: 12,
} as const;

/* ------------------------------------------------------- what src/content says */

const idOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const defaultSettings: Settings = {
  contact: {
    phone: school.enquiries.phoneDisplay,
    whatsapp: school.enquiries.phoneDisplay,
    email: school.enquiries.email,
    officePhones: school.office.phones.map((phone) => phone.display),
    officeEmail: school.office.email,
    careersEmail: school.careersEmail,
    lastDay: 6,
    opens: school.officeHours.opens,
    closes: school.officeHours.closes,
  },
  people: leadership.map((person) => ({ ...person, id: idOf(person.role), photo: null })),
  figures: [{ ...admissionStats[0] }, { ...admissionStats[1] }],
  results: [
    ...classTenResults.map(({ year, registered, passed }) => ({ exam: "Class 10" as const, year, registered, passed })),
    ...classTwelveResults.map(({ year, registered, passed }) => ({ exam: "Class 12" as const, year, registered, passed })),
  ],
  admissionStart: null,
};

/* ----------------------------------------------------------------- cleaning */

export const record = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
export const list = (value: unknown) => (Array.isArray(value) ? (value as unknown[]) : []);

/** Plain text on one line: no control characters, runs of space closed up, and no em dash (the site uses none). */
export function line(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ")
    .replace(/\s*[\u2014\u2015]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

const emailPattern = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
const clockPattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const uploadPattern = /^[a-z0-9-]{8,60}\.(webp|jpg|png)$/;
const monthPattern = /^(January|February|March|April|May|June|July|August|September|October|November|December) 20\d{2}$/;

/** The digits a phone dials: ten digits are an Indian number, so 91 goes in front. Empty when it is not a number. */
export function dialled(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) return `91${digits}`;
  return digits.length >= 11 && digits.length <= 14 ? digits : "";
}

/** A mobile number typed in one run is given its spaces, so that it can be read: 91500 97980. */
const phone = (value: unknown, fallback: string, country = "") => {
  const text = line(value, 24).replace(/[^\d+ ]/g, "");
  if (!dialled(text)) return fallback;
  const mobile = text.replace(/ /g, "").match(/^(?:\+?91|0)?([6-9]\d{4})(\d{5})$/);
  return mobile ? `${country}${mobile[1]} ${mobile[2]}` : text;
};
const email = (value: unknown, fallback: string) => {
  const text = line(value, 120);
  return emailPattern.test(text) ? text : fallback;
};
const clock = (value: unknown, fallback: string) => (typeof value === "string" && clockPattern.test(value) ? value : fallback);

export function readUpload(value: unknown): Upload | null {
  const data = record(value);
  const width = Number(data.width);
  const height = Number(data.height);
  if (typeof data.file !== "string" || !uploadPattern.test(data.file)) return null;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 6000 || height > 6000) return null;
  const small = typeof data.small === "string" && uploadPattern.test(data.small) ? data.small : "";
  return { file: data.file, width, height, ...(small && { small }) };
}

/** The address of an uploaded photograph, served by src/app/photos. */
export const uploadHref = (upload: Upload) => `/photos/${upload.file}`;
/** The small one, or the photograph itself when it was small to begin with. */
export const uploadSmallHref = (upload: Upload) => `/photos/${upload.small ?? upload.file}`;
/** Both sizes for a browser to choose from. */
export const uploadSet = (upload: Upload) => (upload.small ? `${uploadSmallHref(upload)} ${smallWidth}w, ${uploadHref(upload)} ${upload.width}w` : undefined);
/** Every stored file behind a photograph, for clearing it out. */
export const uploadFiles = (upload: Upload) => (upload.small ? [upload.file, upload.small] : [upload.file]);

export function readContact(raw: unknown): Contact {
  const data = record(raw);
  const base = defaultSettings.contact;
  const officePhones = list(data.officePhones)
    .map((value) => phone(value, ""))
    .filter(Boolean)
    .slice(0, settingsLimits.phones);
  return {
    phone: phone(data.phone, base.phone, "+91 "),
    whatsapp: phone(data.whatsapp, base.whatsapp, "+91 "),
    email: email(data.email, base.email),
    officePhones: officePhones.length > 0 ? officePhones : base.officePhones,
    officeEmail: email(data.officeEmail, base.officeEmail),
    careersEmail: email(data.careersEmail, base.careersEmail),
    lastDay: data.lastDay === 5 ? 5 : 6,
    opens: clock(data.opens, base.opens),
    closes: clock(data.closes, base.closes),
  };
}

export function readPeople(raw: unknown): Person[] {
  const people = list(raw).flatMap((value, index) => {
    const data = record(value);
    const name = line(data.name, settingsLimits.name);
    if (!name) return [];
    return [
      {
        id: idOf(line(data.id, 60)) || `person-${index + 1}`,
        name,
        role: line(data.role, settingsLimits.role),
        qualifications: line(data.qualifications, settingsLimits.qualifications),
        photo: readUpload(data.photo),
      },
    ];
  });
  return people.slice(0, settingsLimits.people);
}

function readFigures(raw: unknown): [Figure, Figure] {
  const [first, second] = [0, 1].map((index) => {
    const data = record(list(raw)[index]);
    const figure = line(data.figure, settingsLimits.figure);
    const label = line(data.label, settingsLimits.figureLabel);
    return figure && label ? { figure, label } : defaultSettings.figures[index];
  });
  return [first, second];
}

const count = (value: unknown) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 2000 ? number : null;
};

const monthNames = "January February March April May June July August September October November December".split(" ");
/** "March 2026" as a number that sorts: 202603 */
const monthOrder = (year: string) => Number(year.slice(-4)) * 100 + monthNames.indexOf(year.slice(0, -5)) + 1;

export function readResults(raw: unknown): Result[] {
  const results = list(raw).flatMap((value): Result[] => {
    const data = record(value);
    const year = line(data.year, 20);
    if ((data.exam !== "Class 10" && data.exam !== "Class 12") || !monthPattern.test(year)) return [];
    const registered = count(data.registered);
    const passed = count(data.passed);
    const none = registered === null || registered === 0 || passed === null;
    return [{ exam: data.exam, year, registered: none ? null : registered, passed: none ? null : passed }];
  });
  return results
    .sort((a, b) => a.exam.localeCompare(b.exam) || monthOrder(b.year) - monthOrder(a.year))
    .slice(0, settingsLimits.results);
}

/** Turns anything stored into complete settings; whatever is missing or wrong falls back to src/content. */
export function readSettings(raw: unknown): Settings {
  const data = record(raw);
  const people = readPeople(data.people);
  const results = readResults(data.results);
  const start = Number(data.admissionStart);
  return {
    contact: data.contact ? readContact(data.contact) : defaultSettings.contact,
    people: people.length > 0 ? people : defaultSettings.people,
    figures: data.figures ? readFigures(data.figures) : defaultSettings.figures,
    results: results.length > 0 ? results : defaultSettings.results,
    admissionStart: Number.isInteger(start) && start >= 2020 && start <= 2100 ? start : null,
  };
}

/* ------------------------------------------------------- what the panel refuses */

export type Problems = Record<string, string>;

export function checkContact(raw: unknown): Problems {
  const data = record(raw);
  const problems: Problems = {};
  const wantPhone = (field: "phone" | "whatsapp", what: string) => {
    if (!dialled(line(data[field], 24))) problems[field] = `${what}: enter a number with 10 digits, for example 91500 97980.`;
  };
  const wantEmail = (field: "email" | "officeEmail" | "careersEmail", what: string) => {
    if (!emailPattern.test(line(data[field], 120))) problems[field] = `${what}: check the address.`;
  };
  wantPhone("phone", "Admissions phone");
  wantPhone("whatsapp", "WhatsApp number");
  wantEmail("email", "Admissions email");
  wantEmail("officeEmail", "Office email");
  wantEmail("careersEmail", "Careers email");
  const phones = list(data.officePhones).map((value) => line(value, 24)).filter(Boolean);
  if (phones.length === 0) problems.officePhones = "Give at least one office number.";
  else if (phones.some((value) => !dialled(value))) problems.officePhones = "One of the office numbers does not have 10 digits.";
  if (!clockPattern.test(String(data.opens)) || !clockPattern.test(String(data.closes)) || String(data.opens) >= String(data.closes)) {
    problems.opens = "The office has to close later than it opens.";
  }
  return problems;
}

export function checkResults(raw: unknown): Problems {
  const problems: Problems = {};
  const seen = new Set<string>();
  list(raw).forEach((value, index) => {
    const data = record(value);
    const year = line(data.year, 20);
    const registered = count(data.registered);
    const passed = count(data.passed);
    const name = `${String(data.exam)} ${year}`;
    if (!monthPattern.test(year)) problems[`result-${index}`] = "Write the month and year, for example March 2027.";
    else if (seen.has(name)) problems[`result-${index}`] = `${name} is listed twice.`;
    else if ((registered === null) !== (passed === null)) problems[`result-${index}`] = `${name}: give both numbers, or leave both empty if nobody sat the examination.`;
    else if (registered !== null && passed !== null && passed > registered) problems[`result-${index}`] = `${name}: more passed than registered.`;
    seen.add(name);
  });
  return problems;
}

/* ---------------------------------------------------------- how pages read them */

/** The ways to reach the school, ready for a page: words to show and addresses to open. */
export type Reach = {
  phone: { display: string; href: string };
  whatsapp: { display: string; number: string };
  email: string;
  office: { email: string; phones: Array<{ display: string; href: string }> };
  careersEmail: string;
  hours: { days: string; time: string; opens: string; closes: string; lastDay: 5 | 6 };
};

const dial = (display: string) => ({ display, href: `tel:+${dialled(display)}` });

export function reachOf(contact: Contact): Reach {
  return {
    phone: dial(contact.phone),
    whatsapp: { display: contact.whatsapp, number: dialled(contact.whatsapp) },
    email: contact.email,
    office: { email: contact.officeEmail, phones: contact.officePhones.map(dial) },
    careersEmail: contact.careersEmail,
    hours: {
      days: contact.lastDay === 5 ? "Monday to Friday" : "Monday to Saturday",
      time: `${clockLabel(contact.opens)} to ${clockLabel(contact.closes)}`,
      opens: contact.opens,
      closes: contact.closes,
      lastDay: contact.lastDay,
    },
  };
}

/** A link that opens WhatsApp, with a message already written if there is one. */
export const whatsappLink = (number: string, message?: string) =>
  `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const passPercent = ({ registered, passed }: Result) =>
  registered && passed !== null ? `${Math.floor((passed / registered) * 100)}%` : null;

/** The newest year of an examination that had candidates. */
export const latestResult = (results: Result[], exam: Result["exam"]) => {
  const found = results.find((result) => result.exam === exam && result.registered !== null);
  return found ? { year: found.year, registered: found.registered as number, passed: found.passed as number } : null;
};

/**
 * The June the school year being admitted to starts in. It follows the date (from November, the
 * next June), unless the school has chosen a year, which holds until that school year is over.
 */
export function admittingYear(settings: Settings, today: string) {
  const chosen = settings.admissionStart;
  return chosen !== null && today <= `${chosen + 1}-05-31` ? chosen : admissionYear(today);
}
