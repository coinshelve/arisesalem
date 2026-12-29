/**
 * School-year calendars typed in the admin panel. They have the shape of the ones in
 * src/content/calendars, with one difference: a calendar can be kept as a draft until every
 * date is in, and only a published one is shown.
 *
 * Also here: reading dates out of pasted text, so a list from WhatsApp or a spreadsheet does not
 * have to be typed again row by row.
 */
import { isDay } from "@/lib/campaign";
import { line, list, record, type Problems } from "@/lib/settings";
import { monthName, type SchoolYear, type YearDay, type YearKind, type YearMonth } from "@/content/year";

/** Something the school marks whose new date is still to be typed in. `last` says when it was the year before. */
export type WaitingDay = { kind: YearKind; what: string; last: string };
/** `waiting` is only ever seen in the panel: parents see an entry once it has its date. */
export type StoredCalendar = SchoolYear & { waiting: WaitingDay[]; published: boolean; savedAt: string };

export const calendarLimits = { what: 90, days: 400, last: 40, note: 160, notes: 6 } as const;

const kinds: readonly YearKind[] = ["exam", "meeting", "holiday", "event", "school"];

/** The ten months of a school year, June to March, as YYYY-MM. */
export const monthsOf = (startYear: number) =>
  Array.from({ length: 10 }, (_, index) => {
    const month = 6 + index;
    return `${startYear + (month > 12 ? 1 : 0)}-${String(((month - 1) % 12) + 1).padStart(2, "0")}`;
  });

const kindOf = (value: unknown): YearKind => (kinds.includes(value as YearKind) ? (value as YearKind) : "event");

const inOrder = (a: YearDay, b: YearDay) => a.on.localeCompare(b.on) || a.what.localeCompare(b.what);

function readDay(raw: unknown): YearDay | null {
  const data = record(raw);
  const what = line(data.what, calendarLimits.what);
  if (!isDay(data.on) || !what) return null;
  const kind = kindOf(data.kind);
  const until = isDay(data.until) && data.until > data.on && data.until.slice(0, 7) === data.on.slice(0, 7) ? data.until : undefined;
  const week = Number.isInteger(data.week) && Number(data.week) >= 1 && Number(data.week) <= 5 ? Number(data.week) : undefined;
  return { kind, on: data.on, what, ...(until && { until }), ...(week && { week }) };
}

const readWaiting = (raw: unknown): WaitingDay[] => {
  const data = record(raw);
  const what = line(data.what, calendarLimits.what);
  return what ? [{ kind: kindOf(data.kind), what, last: line(data.last, calendarLimits.last) }] : [];
};

/** Days sorted into the months of a school year. A day outside June to March is left out. */
export function monthsFrom(startYear: number, days: YearDay[]): YearMonth[] {
  return monthsOf(startYear).map((month) => ({ month, days: days.filter((day) => day.on.startsWith(month)).sort(inOrder) }));
}

export function readCalendar(raw: unknown): StoredCalendar | null {
  const data = record(raw);
  const startYear = Number(data.startYear);
  if (!Number.isInteger(startYear) || startYear < 2020 || startYear > 2100) return null;
  const days = list(data.months)
    .flatMap((month) => list(record(month).days))
    .flatMap((day) => readDay(day) ?? [])
    .slice(0, calendarLimits.days);
  return {
    startYear,
    pdf: typeof data.pdf === "string" && /^\/[^\s"'<>]*$/.test(encodeURI(data.pdf)) ? data.pdf : "",
    notes: list(data.notes)
      .map((note) => line(note, calendarLimits.note))
      .filter(Boolean)
      .slice(0, calendarLimits.notes),
    months: monthsFrom(startYear, days),
    waiting: list(data.waiting).flatMap(readWaiting).slice(0, calendarLimits.days),
    published: data.published === true,
    savedAt: typeof data.savedAt === "string" ? data.savedAt : "",
  };
}

export const readCalendars = (raw: unknown): StoredCalendar[] =>
  list(record(raw).years)
    .flatMap((year) => readCalendar(year) ?? [])
    .sort((a, b) => b.startYear - a.startYear);

/** A row as the panel sends it. Without a date yet, `on` is empty and `last` says when it was last year. */
export type CalendarRow = { kind: YearKind; on: string; until: string; what: string; week?: number; last?: string };

/** "14 July", "7 to 11 July" or "week 1 of November". */
export function whenOf({ on, until, week }: Pick<YearDay, "on" | "until" | "week">) {
  const month = monthName(on.slice(0, 7));
  if (week) return `week ${week} of ${month}`;
  return until ? `${Number(on.slice(8))} to ${Number(until.slice(8))} ${month}` : `${Number(on.slice(8))} ${month}`;
}

/** Days that keep their date whatever the year, as calendars name them. */
const sameEveryYear: Array<[RegExp, string]> = [
  [/^(world )?environment day$/i, "06-05"],
  [/^(international )?yoga day$/i, "06-21"],
  [/^independence day$/i, "08-15"],
  [/^teachers['\u2019]? day$/i, "09-05"],
  [/^gandhi jayanth?i$/i, "10-02"],
  [/^children['\u2019]?s day$/i, "11-14"],
  [/^christmas( day)?$/i, "12-25"],
  [/^new year(['\u2019]?s day)?$/i, "01-01"],
  [/^republic day$/i, "01-26"],
];

/**
 * Last year's entries as the start of a new calendar. The days that never move keep their date;
 * every other one comes across with its name, to be given its new date. A celebration that would
 * fall on a Sunday is left without one too, since the school marks it on another day.
 */
export function carryOver(previous: SchoolYear, startYear: number): CalendarRow[] {
  return previous.months
    .flatMap((month) => month.days)
    .map((day): CalendarRow => {
      const fixed = sameEveryYear.find(([name]) => name.test(day.what.trim()))?.[1];
      const on = fixed ? `${startYear + (fixed < "06" ? 1 : 0)}-${fixed}` : "";
      const sunday = on !== "" && new Date(`${on}T00:00:00Z`).getUTCDay() === 0;
      return { kind: day.kind, what: day.what, until: "", on: sunday && day.kind !== "holiday" ? "" : on, last: whenOf(day) };
    });
}

const monthIn = (day: string) => (isDay(`${day.slice(0, 7)}-01`) ? monthName(day.slice(0, 7)) : "That month");

/** What stops a calendar being saved, by row: `row-0`, `row-1` and so on. A row without a date yet is fine. */
export function checkRows(rows: CalendarRow[], startYear: number): Problems {
  const problems: Problems = {};
  const first = `${startYear}-06-01`;
  const last = `${startYear + 1}-03-31`;
  rows.forEach((row, index) => {
    const field = `row-${index}`;
    if (!row.on) return;
    if (!isDay(row.on)) problems[field] = `${monthIn(row.on)} has no such day.`;
    else if (row.on < first || row.on > last) problems[field] = `This calendar runs from June ${startYear} to March ${startYear + 1}. Check the year.`;
    else if (!line(row.what, calendarLimits.what)) problems[field] = "Say what happens that day.";
    else if (row.until && !isDay(row.until)) problems[field] = `${monthIn(row.on)} has no such last day.`;
    else if (row.until && row.until <= row.on) problems[field] = "The last day has to be after the first.";
    else if (row.until && row.until.slice(0, 7) !== row.on.slice(0, 7)) problems[field] = "This runs into the next month. Add one row for each month.";
  });
  return problems;
}

/* --------------------------------------------------------------- pasted text */

const monthNumbers: Record<string, number> = {};
"january february march april may june july august september october november december".split(" ").forEach((name, index) => {
  monthNumbers[name] = index + 1;
  monthNumbers[name.slice(0, 3)] = index + 1;
});
monthNumbers.sept = 9;

const monthWord = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const nth = "(\\d{1,2})(?:st|nd|rd|th)?";
const between = "\\s*(?:-|\\u2013|to|till|until|and|&)\\s*";

/** The kind of day the words suggest. The office can change it before saving. */
export function guessKind(what: string): YearKind {
  if (/\b(ptm|parent|open house)\b/i.test(what)) return "meeting";
  if (/\b(exam|examination|assessment|test|half.?yearly|annual exam|revision|practical|pre.?board|unit)/i.test(what)) return "exam";
  if (/(holiday|vacation|closed|puja|pooja|jayanth?i|bakrid|muharram|ramzan|eid|milad|christmas|pongal|deepavali|diwali|republic day|independence day|good friday|new year|chaturthi)/i.test(what)) return "holiday";
  if (/(reopen|re-open|begins|last working|admission|registration|term|orientation|fee)/i.test(what)) return "school";
  return "event";
}

export type Pasted = { rows: CalendarRow[]; unread: string[] };

/**
 * Reads a pasted list, one day to a line: "15 August Independence Day", "7 to 11 July - Periodic
 * Assessment 1", "02/10/2026, Gandhi Jayanthi". The year is worked out from the month when it is
 * not written. Lines without a date it can be sure of come back as they were, for typing by hand.
 */
export function readPasted(text: string, startYear: number): Pasted {
  const rows: CalendarRow[] = [];
  const unread: string[] = [];
  const dayOf = (day: number, month: number) => {
    const value = `${startYear + (month < 6 ? 1 : 0)}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return isDay(value) ? value : "";
  };
  const patterns: Array<[RegExp, (found: RegExpExecArray) => [string, string]]> = [
    // 07/07/2026 to 11/07/2026, 07-07-26
    [
      new RegExp(`(\\d{1,2})[./-](\\d{1,2})[./-](?:20)?\\d{2}(?:${between}(\\d{1,2})[./-](\\d{1,2})[./-](?:20)?\\d{2})?`, "i"),
      (found) => [dayOf(Number(found[1]), Number(found[2])), found[3] ? dayOf(Number(found[3]), Number(found[4])) : ""],
    ],
    // 7 to 11 July, 7th - 11th July 2026
    [
      new RegExp(`${nth}${between}${nth}\\s+(?:of\\s+)?${monthWord}\\b\\.?,?(?:\\s*20\\d{2})?`, "i"),
      (found) => [dayOf(Number(found[1]), monthNumbers[found[3].toLowerCase()]), dayOf(Number(found[2]), monthNumbers[found[3].toLowerCase()])],
    ],
    // 15 August, 15th Aug 2026, 15-Aug-2026
    [
      new RegExp(`${nth}[\\s-]+(?:of\\s+)?${monthWord}\\b\\.?,?(?:[\\s-]*20\\d{2})?`, "i"),
      (found) => [dayOf(Number(found[1]), monthNumbers[found[2].toLowerCase()]), ""],
    ],
    // August 15, Aug 15th 2026
    [
      new RegExp(`\\b${monthWord}\\.?\\s+${nth}\\b,?(?:\\s*20\\d{2})?`, "i"),
      (found) => [dayOf(Number(found[2]), monthNumbers[found[1].toLowerCase()]), ""],
    ],
  ];

  for (const raw of text.split(/\r?\n/)) {
    const written = raw.replace(/\t+/g, " ").replace(/\s+/g, " ").trim();
    if (!written) continue;
    const row = patterns.reduce<CalendarRow | null>((done, [pattern, read]) => {
      if (done) return done;
      const found = pattern.exec(written);
      if (!found) return null;
      const [on, until] = read(found);
      const what = line(
        `${written.slice(0, found.index)} ${written.slice(found.index + found[0].length)}`
          // The day of the week and the marks between the date and the words are not part of the words.
          .replace(/\(?\b(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)?\b\.?\)?/gi, " ")
          .replace(/^[\s,:;|*\u2022\u2013-]+|[\s,:;|\u2013-]+$/g, ""),
        calendarLimits.what,
      );
      if (!on || !what) return null;
      const monthEnd = until && until.slice(0, 7) === on.slice(0, 7) && until > on ? until : "";
      return { kind: guessKind(what), on, until: monthEnd, what };
    }, null);
    if (row) rows.push(row);
    else unread.push(written.slice(0, 160));
  }
  return { rows, unread };
}
