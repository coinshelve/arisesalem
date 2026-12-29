/**
 * The enquiry book: every enquiry and visit request sent from the website, and what the office
 * has done about it. Plain rules, used by the admin panel, the server and the tests; the book
 * itself is kept by src/lib/lead-store.ts.
 */
import { promiseMinutes, readEnquiry, type Enquiry } from "@/lib/enquiry";
import { callDue, dueText, indiaClock, type Hours } from "@/lib/office";
import { addDays, isDay } from "@/lib/campaign";
import { dialled, line, list, record } from "@/lib/settings";

export const leadStatuses = ["new", "tried", "called", "visit", "visited", "joined", "closed"] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export const leadStatusNames: Record<LeadStatus, string> = {
  new: "New",
  tried: "No answer",
  called: "Called",
  visit: "Visit booked",
  visited: "Visited",
  joined: "Registered",
  closed: "Not joining",
};

/** What can come of the next call or visit, in the words the office would use, by where an enquiry stands. */
export const nextSteps: Record<LeadStatus, Array<{ to: LeadStatus; label: string }>> = {
  new: [
    { to: "called", label: "We spoke" },
    { to: "tried", label: "No answer" },
    { to: "visit", label: "Visit booked" },
    { to: "closed", label: "Not joining" },
  ],
  tried: [
    { to: "called", label: "We spoke" },
    { to: "tried", label: "Still no answer" },
    { to: "visit", label: "Visit booked" },
    { to: "closed", label: "Not joining" },
  ],
  called: [
    { to: "visit", label: "Visit booked" },
    { to: "joined", label: "Registered" },
    { to: "closed", label: "Not joining" },
  ],
  visit: [
    { to: "visited", label: "They came" },
    { to: "called", label: "Did not come" },
    { to: "joined", label: "Registered" },
    { to: "closed", label: "Not joining" },
  ],
  visited: [
    { to: "joined", label: "Registered" },
    { to: "closed", label: "Not joining" },
  ],
  joined: [{ to: "called", label: "Open again" }],
  closed: [{ to: "called", label: "Open again" }],
};

/** Those the office still has something to do about. */
export const openStatuses: readonly LeadStatus[] = ["new", "tried", "called", "visit", "visited"];

export type Lead = Enquiry & {
  id: string;
  /** When it first arrived, and when the same parent last sent it again. */
  at: string;
  again: string;
  times: number;
  status: LeadStatus;
  /** When the status first moved on from New: the moment somebody rang. */
  answeredAt: string;
  note: string;
  /** The day to ring again, or the day of the visit (YYYY-MM-DD), or empty. */
  next: string;
};

export const leadLimits = { note: 600, warnAt: 4000 } as const;

const time = (value: unknown) => (typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : "");

export function readLead(raw: unknown): Lead | null {
  const data = record(raw);
  const at = time(data.at);
  if (typeof data.id !== "string" || !/^[a-z0-9-]{6,40}$/.test(data.id) || !at) return null;
  return {
    ...readEnquiry(data),
    id: data.id,
    at,
    again: time(data.again),
    times: Number.isInteger(data.times) && Number(data.times) > 0 ? Number(data.times) : 1,
    status: leadStatuses.includes(data.status as LeadStatus) ? (data.status as LeadStatus) : "new",
    answeredAt: time(data.answeredAt),
    note: typeof data.note === "string" ? data.note.slice(0, leadLimits.note) : "",
    next: isDay(data.next) ? data.next : "",
  };
}

/** The book, newest first. */
export const readBook = (raw: unknown): Lead[] =>
  list(record(raw).leads)
    .flatMap((value) => readLead(value) ?? [])
    .sort((a, b) => (b.again || b.at).localeCompare(a.again || a.at));

const DAY = 86_400_000;

/**
 * Adds an enquiry to the book. A parent who sends the same thing twice within a day (Submit and
 * then WhatsApp, or a second try) is one entry, marked as sent again, so nobody is rung twice.
 */
export function addToBook(book: Lead[], enquiry: Enquiry, now: Date, id: string): Lead[] {
  const at = now.toISOString();
  const number = dialled(enquiry.phone);
  const earlier = book.find(
    (lead) =>
      lead.status === "new" &&
      dialled(lead.phone) === number &&
      lead.kind === enquiry.kind &&
      lead.grade === enquiry.grade &&
      now.getTime() - Date.parse(lead.at) < DAY,
  );
  if (earlier) {
    // The later name and email are the parent's latest word, so a mistyped name is put right.
    const merged: Lead = { ...earlier, parentName: enquiry.parentName, email: enquiry.email || earlier.email, ref: earlier.ref || enquiry.ref, again: at, times: earlier.times + 1 };
    return [merged, ...book.filter((lead) => lead !== earlier)];
  }
  return [{ ...enquiry, id, at, again: "", times: 1, status: "new", answeredAt: "", note: "", next: "" }, ...book];
}

export type LeadChange = { status?: LeadStatus; note?: string; next?: string };

export function changeLead(lead: Lead, change: LeadChange, now: Date): Lead {
  const status = change.status && leadStatuses.includes(change.status) ? change.status : lead.status;
  return {
    ...lead,
    status,
    answeredAt: status === "new" ? "" : lead.answeredAt || now.toISOString(),
    note: change.note === undefined ? lead.note : String(change.note).replace(/\r\n?/g, "\n").trim().slice(0, leadLimits.note),
    next: change.next === undefined ? lead.next : isDay(change.next) ? change.next : "",
  };
}

/**
 * What the desk puts in front of the office today: parents still waiting for their first call
 * (the one due first on top), those to ring again, and visits, with any whose day has gone by
 * without a word about whether they came.
 */
export function dayList(book: Lead[], today: string, due: (lead: Lead) => number) {
  const waiting = book.filter((lead) => lead.status === "new").sort((a, b) => due(a) - due(b));
  const again = book
    .filter((lead) => ["tried", "called", "visited"].includes(lead.status) && lead.next && lead.next <= today)
    .sort((a, b) => a.next.localeCompare(b.next) || a.at.localeCompare(b.at));
  const visits = book.filter((lead) => lead.status === "visit").sort((a, b) => (a.next || "9").localeCompare(b.next || "9"));
  return { waiting, again, visits };
}

/** When the promised call to this parent is due, counting open office time only. */
export const dueAt = (lead: Lead, hours: Hours, closed: readonly string[]) => callDue(Date.parse(lead.at), hours, closed, promiseMinutes);

/** "5 minutes", "1 hour 10 minutes", "3 days" */
export function spell(ms: number) {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
  if (minutes < 60) return plural(minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 && hours < 6 ? `${plural(hours, "hour")} ${plural(minutes % 60, "minute")}` : plural(hours, "hour");
  return plural(Math.floor(hours / 24), "day");
}

const HOUR = promiseMinutes * 60_000;

/** The promised hour as the desk's clock shows it: how much is left, or by how much it has been missed. */
export function clockOn(due: number, now: number): { tone: "late" | "soon" | "fine" | "later"; text: string; used: number } {
  const left = due - now;
  if (left < 0) return { tone: "late", text: `Late by ${spell(Math.max(60_000, -left))}`, used: 1 };
  if (left > HOUR) return { tone: "later", text: `Call ${dueText(due, now)}`, used: 0 };
  return { tone: left <= HOUR / 3 ? "soon" : "fine", text: left < 60_000 ? "Due now" : `${spell(left)} left`, used: 1 - left / HOUR };
}

/** How many new enquiries arrived on each of the last days, oldest first. */
export function perDay(book: Lead[], today: string, days = 14) {
  const counts = new Map<string, number>();
  for (const lead of book) {
    const day = indiaClock(Date.parse(lead.at)).day;
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return Array.from({ length: days }, (_, index) => {
    const day = addDays(today, index - days + 1);
    return { day, count: counts.get(day) ?? 0 };
  });
}

/* ------------------------------------------------------------- the spreadsheet */

const stamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** One cell: quoted, and never something a spreadsheet would run as a formula. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

/** The book as a file Excel and Google Sheets open, one enquiry to a row. */
export function bookAsCsv(book: Lead[]) {
  const head = ["Received", "Request", "Grade", "Parent", "Phone", "Email", "Status", "Next step on", "Notes", "Sent by", "Times sent", "Page", "Advertisement"];
  const rows = book.map((lead) => [
    stamp.format(new Date(lead.at)).replace(",", ""),
    lead.kind === "visit" ? "Campus visit" : "Admission enquiry",
    lead.grade,
    line(lead.parentName, 80),
    // Without its plus sign, so a spreadsheet keeps it as written
    lead.phone.replace(/^\+/, ""),
    lead.email,
    leadStatusNames[lead.status],
    lead.next,
    lead.note.replace(/\s*\n\s*/g, " / "),
    lead.via === "whatsapp" ? "WhatsApp button" : "Submit",
    String(lead.times),
    lead.page,
    lead.ref,
  ]);
  // The first character tells Excel the file is UTF-8.
  return `\ufeff${[head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
