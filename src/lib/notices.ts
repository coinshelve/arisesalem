/**
 * What the school switches on for a day or a few days: a notice on every page, a closure (rain,
 * an election, a function), and a greeting on a special day.
 *
 * Plain rules, used by the pages, the admin panel and the script that picks the right one by the
 * visitor's own date (components/NoticeStrip.tsx). Nothing shows unless the school switched it
 * on, and everything comes off by itself when its last day is over.
 */
import { addDays, daysBetween, isDay } from "@/lib/campaign";
import { line, list, record, type Problems } from "@/lib/settings";

export type NoticeKind = "closed" | "notice";

export type Notice = {
  id: string;
  kind: NoticeKind;
  title: string;
  text: string;
  /** First and last day it shows (YYYY-MM-DD). For a closure, the days the school is closed. */
  from: string;
  until: string;
  /** A page or address the notice leads to, or empty. */
  href: string;
};

export type SpecialDay = {
  id: string;
  name: string;
  /** A day that is the same every year, as MM-DD; empty when the date moves. */
  yearly: string;
  /** For a day that moves: its next date, set by the school, or empty. */
  date: string;
  on: boolean;
  /** The greeting on the website that day. */
  greeting: string;
};

export type Notices = { notices: Notice[]; days: SpecialDay[] };

export const noticeLimits = { title: 70, text: 180, greeting: 90, name: 40, notices: 30, days: 40, ahead: 400 } as const;

/** Days schools in Tamil Nadu mark. All start switched off; the ones whose date moves wait for a date. */
export const knownDays: SpecialDay[] = (
  [
    ["new-year", "New Year", "01-01", "Happy New Year from everyone at ARISE"],
    ["pongal", "Pongal", "", "Happy Pongal from everyone at ARISE"],
    ["republic-day", "Republic Day", "01-26", "Happy Republic Day from everyone at ARISE"],
    ["science-day", "National Science Day", "02-28", "Happy National Science Day to our young scientists"],
    ["ramzan", "Ramzan", "", "Eid Mubarak from everyone at ARISE"],
    ["tamil-new-year", "Tamil New Year", "04-14", "Happy Tamil New Year from everyone at ARISE"],
    ["bakrid", "Bakrid", "", "Eid Mubarak from everyone at ARISE"],
    ["environment-day", "World Environment Day", "06-05", "Happy World Environment Day from everyone at ARISE"],
    ["yoga-day", "International Yoga Day", "06-21", "Happy Yoga Day from everyone at ARISE"],
    ["independence-day", "Independence Day", "08-15", "Happy Independence Day from everyone at ARISE"],
    ["sports-day", "National Sports Day", "08-29", "Happy National Sports Day to our players and coaches"],
    ["teachers-day", "Teachers' Day", "09-05", "Happy Teachers' Day to every teacher at ARISE"],
    ["gandhi-jayanthi", "Gandhi Jayanthi", "10-02", "Remembering Mahatma Gandhi today"],
    ["deepavali", "Deepavali", "", "Happy Deepavali from everyone at ARISE"],
    ["childrens-day", "Children's Day", "11-14", "Happy Children's Day to every child at ARISE"],
    ["christmas", "Christmas", "12-25", "Merry Christmas from everyone at ARISE"],
  ] as const
).map(([id, name, yearly, greeting]) => ({ id, name, yearly, date: "", on: false, greeting }));

const idPattern = /^[a-z0-9-]{1,40}$/;
const hrefPattern = /^(\/(?!\/)[^\s"'<>]*|https:\/\/[^\s"'<>]+)$/;
const day = (value: unknown) => (isDay(value) ? value : "");

export function readNotice(raw: unknown): Notice | null {
  const data = record(raw);
  const title = line(data.title, noticeLimits.title);
  const from = day(data.from);
  if (!title || !from) return null;
  const until = day(data.until);
  const href = line(data.href, 200);
  return {
    id: typeof data.id === "string" && idPattern.test(data.id) ? data.id : `notice-${from}`,
    kind: data.kind === "closed" ? "closed" : "notice",
    title,
    text: line(data.text, noticeLimits.text),
    from,
    until: until >= from ? until : from,
    href: hrefPattern.test(href) ? href : "",
  };
}

export function readSpecialDay(raw: unknown): SpecialDay | null {
  const data = record(raw);
  const id = typeof data.id === "string" && idPattern.test(data.id) ? data.id : "";
  const known = knownDays.find((entry) => entry.id === id);
  const name = known?.name ?? line(data.name, noticeLimits.name);
  if (!id || !name) return null;
  const yearly = known ? known.yearly : /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(data.yearly)) ? String(data.yearly) : "";
  return {
    id,
    name,
    yearly,
    date: yearly ? "" : day(data.date),
    on: data.on === true,
    greeting: line(data.greeting, noticeLimits.greeting) || known?.greeting || `Today is ${name} at ARISE`,
  };
}

/** Everything stored, with the known days always listed. */
export function readNotices(raw: unknown): Notices {
  const data = record(raw);
  const stored = list(data.days).flatMap((value) => readSpecialDay(value) ?? []);
  const days = [
    ...knownDays.map((known) => stored.find((entry) => entry.id === known.id) ?? known),
    ...stored.filter((entry) => !knownDays.some((known) => known.id === entry.id)),
  ];
  return {
    notices: list(data.notices)
      .flatMap((value) => readNotice(value) ?? [])
      .slice(0, noticeLimits.notices),
    days: days.slice(0, noticeLimits.days),
  };
}

export function checkNotice(raw: unknown, today: string): Problems {
  const data = record(raw);
  const problems: Problems = {};
  if (!line(data.title, noticeLimits.title)) problems.title = "Write what parents should read first.";
  if (!isDay(data.from)) problems.from = "Choose the first day.";
  else if (data.from > addDays(today, noticeLimits.ahead)) problems.from = "That is more than a year away. Check the year.";
  if (data.until && !isDay(data.until)) problems.until = "Choose the last day.";
  else if (isDay(data.from) && isDay(data.until) && data.until < data.from) problems.until = "The last day is before the first.";
  else if ((isDay(data.until) ? data.until : isDay(data.from) ? data.from : today) < today) problems.until = "That day has passed, so nobody would see it.";
  const href = line(data.href, 200);
  if (href && !hrefPattern.test(href)) problems.href = "Start the link with https:// or, for a page on this website, with /.";
  return problems;
}

/** The next time a special day comes round, on or after a day, or empty when no date is set for it. */
export function nextDate(special: SpecialDay, from: string) {
  if (!special.yearly) return special.date >= from ? special.date : "";
  const year = Number(from.slice(0, 4));
  return [year, year + 1].map((value) => `${value}-${special.yearly}`).find((date) => isDay(date) && date >= from) ?? "";
}

/** One thing the strip at the top of every page could say, and the days it is right for. */
export type StripItem = { id: string; kind: NoticeKind | "day"; title: string; text: string; from: string; until: string; href: string };

const rank = { closed: 0, notice: 1, day: 2 } as const;

/**
 * Everything the strip may need to say in the days after a page is built, most important first.
 * The page is rebuilt once a day; the visitor's own date then picks the first that is right.
 */
export function stripItems({ notices, days }: Notices, today: string, ahead = 10): StripItem[] {
  const last = addDays(today, ahead);
  const items: StripItem[] = notices.map((notice) => ({
    ...notice,
    // A closure is said the day before as well, when families are planning the morning.
    from: notice.kind === "closed" ? addDays(notice.from, -1) : notice.from,
  }));
  for (const special of days) {
    const date = special.on ? nextDate(special, today) : "";
    if (date) items.push({ id: special.id, kind: "day", title: special.greeting, text: "", from: date, until: date, href: "" });
  }
  return items
    .filter((item) => item.until >= today && item.from <= last)
    .sort((a, b) => rank[a.kind] - rank[b.kind] || a.from.localeCompare(b.from));
}

/** The first words of a strip item, closed with a full stop when more words follow them. */
export const stripTitle = ({ title, text }: Pick<StripItem, "title" | "text">) => (text && !/[.!?:,]$/.test(title) ? `${title}.` : title);

/** The one thing the strip says on a day. */
export const stripOn = (items: StripItem[], today: string) => items.find((item) => item.from <= today && item.until >= today) ?? null;

/** Each day the school has said it is closed, from a day on. */
export function closedDays({ notices }: Notices, from: string, ahead = 40): string[] {
  const days = new Set<string>();
  for (const notice of notices) {
    if (notice.kind !== "closed") continue;
    for (let index = 0; index <= daysBetween(notice.from, notice.until) && index < 120; index += 1) {
      const date = addDays(notice.from, index);
      if (date >= from && daysBetween(from, date) <= ahead) days.add(date);
    }
  }
  return [...days].sort();
}
