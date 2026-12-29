/**
 * What a school-year calendar is made of, and how the site picks which one to show.
 *
 * Each school year is one file in src/content/calendars/, listed in calendars/index.ts. The
 * School day and calendar page shows the year that today's date falls in. A school year runs from 1 June to
 * 31 May, so on 1 June the next published calendar takes over by itself. When the school has
 * not yet published the calendar for the year now running, the latest one stays on the page
 * and says so. How to add a year: docs/new-school-year.md.
 */

export type YearKind = "exam" | "meeting" | "holiday" | "event" | "school";

/** The kinds of day, in the order of the key. Every day on the calendar is one of these. */
export const yearKinds: Array<{ kind: YearKind; label: string }> = [
  { kind: "exam", label: "Assessments and examinations" },
  { kind: "meeting", label: "Parent–teacher meetings" },
  { kind: "holiday", label: "Holidays" },
  { kind: "event", label: "Celebrations and events" },
  { kind: "school", label: "Term dates and admissions" },
];

export type YearDay = {
  kind: YearKind;
  /** The day, or the first day of something that lasts several days (YYYY-MM-DD). */
  on: string;
  /** The last day, for something that lasts several days (YYYY-MM-DD, in the same month). */
  until?: string;
  /** For dates the handbook gives only as a week of the month. */
  week?: number;
  what: string;
};

export type YearMonth = {
  /** YYYY-MM */
  month: string;
  days: YearDay[];
};

/** One school year's published calendar. */
export type SchoolYear = {
  /** The calendar year the school year starts in: 2026 for 2026–27. */
  startYear: number;
  /** The school's own calendar for the year, as a path on this site (a PDF in public/). */
  pdf: string;
  /** Rules from the handbook that shape every family's year. */
  notes: string[];
  /** June of startYear to March of the next year, every month with at least one day. */
  months: YearMonth[];
};

/** "2025–26": the start year, then the last two digits of the next. */
export const yearLabel = (startYear: number) =>
  `${startYear}–${String(startYear + 1)
    .slice(-2)
    .padStart(2, "0")}`;

const monthWord = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });
/** "2025-06" as "June". */
export const monthName = (month: string) => monthWord.format(new Date(`${month}-01T00:00:00Z`));

const isoDay = /^\d{4}-\d{2}-\d{2}$/;
const kinds = new Set<string>(yearKinds.map((entry) => entry.kind));

/**
 * Stops the build on a calendar that is half filled in or mistyped, so a wrong date cannot be
 * published by accident: ten months from June to March, in order, every day inside its month,
 * in date order, with a known kind and a wording.
 */
export function checkSchoolYear(year: SchoolYear) {
  const label = yearLabel(year.startYear);
  const fail = (problem: string): never => {
    throw new Error(`Calendar ${label}: ${problem}`);
  };
  if (!Number.isInteger(year.startYear) || year.startYear < 2000) fail("startYear must be a year such as 2026.");
  if (!year.pdf.startsWith("/")) fail("pdf must be a path on this site, starting with /.");
  if (year.months.length !== 10) fail(`expected the ten months June to March, found ${year.months.length}.`);

  year.months.forEach((entry, index) => {
    const number = 6 + index;
    const expected = `${year.startYear + (number > 12 ? 1 : 0)}-${String(((number - 1) % 12) + 1).padStart(2, "0")}`;
    if (entry.month !== expected) fail(`month ${index + 1} must be ${expected}, found ${entry.month}.`);
    if (entry.days.length === 0) fail(`${entry.month} has no days yet.`);

    let last = "";
    for (const day of entry.days) {
      const where = `${day.on} "${day.what}"`;
      if (!isoDay.test(day.on) || !day.on.startsWith(entry.month)) fail(`${where} is not a date in ${entry.month}.`);
      if (!Number.isFinite(Date.parse(day.on)) || new Date(day.on).toISOString().slice(0, 10) !== day.on) {
        fail(`${where} is not a real date.`);
      }
      if (day.on < last) fail(`${where} is out of date order.`);
      last = day.on;
      if (!kinds.has(day.kind)) fail(`${where} has an unknown kind "${day.kind}".`);
      if (!day.what.trim()) fail(`${day.on} has no wording.`);
      if (day.until && (!isoDay.test(day.until) || !day.until.startsWith(entry.month) || day.until <= day.on)) {
        fail(`${where} ends on ${day.until}, which is not a later day in ${entry.month}.`);
      }
      if (day.week !== undefined && (!Number.isInteger(day.week) || day.week < 1 || day.week > 5)) {
        fail(`${where} has a week outside 1 to 5.`);
      }
    }
  });
  if (!year.notes.every((note) => note.trim())) fail("a note is empty.");
}

/** The first and last day of a school year: 1 June to 31 May. */
const spanOf = (startYear: number) => ({ from: `${startYear}-06-01`, to: `${startYear + 1}-05-31` });

export type CalendarChoice = {
  year: SchoolYear;
  /**
   * "current": today falls in this school year.
   * "ended": the school has not published a calendar for the year now running, so this is the latest.
   * "upcoming": no calendar has begun yet, so this is the first to come.
   */
  state: "current" | "ended" | "upcoming";
  /** Every other published calendar, newest first, for the links to their PDFs. */
  others: SchoolYear[];
};

/**
 * Picks the calendar to show on a given day (YYYY-MM-DD, India). The calendars are the
 * published ones; the list needs at least one.
 */
export function pickCalendar(years: SchoolYear[], today: string): CalendarChoice {
  const newest = [...years].sort((a, b) => b.startYear - a.startYear);
  const inYear = newest.find((entry) => {
    const { from, to } = spanOf(entry.startYear);
    return today >= from && today <= to;
  });
  const latest = newest[0];
  const first = newest[newest.length - 1];

  let year = inYear;
  let state: CalendarChoice["state"] = "current";
  if (!year && today > spanOf(latest.startYear).to) {
    year = latest;
    state = "ended";
  }
  if (!year) {
    year = first;
    state = "upcoming";
  }
  const shown = year;
  return { year: shown, state, others: newest.filter((entry) => entry !== shown) };
}
