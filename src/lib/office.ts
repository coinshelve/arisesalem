/**
 * When the school office is open, on India's clock (which never changes for summer), whatever
 * clock the reader's phone keeps. Used by the WhatsApp block on every page, and by the admin
 * panel to work out when the promised call is due.
 */
import { addDays } from "@/lib/campaign";

export type Hours = { opens: string; closes: string; lastDay: 5 | 6 };

const INDIA = 330 * 60_000;
const DAY = 86_400_000;

const minutesIn = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5));

/** The day (YYYY-MM-DD) and the minute of it in India at a moment. */
export function indiaClock(at: number) {
  const shifted = new Date(at + INDIA);
  return { day: shifted.toISOString().slice(0, 10), minute: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
}

/** The moment a clock time falls on a day in India. */
const momentOf = (day: string, minute: number) => Date.parse(`${day}T00:00:00Z`) + minute * 60_000 - INDIA;

const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();
const weekdayName = (day: string) => new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

const works = (day: string, hours: Hours, closed: readonly string[]) => {
  const number = weekday(day);
  return number >= 1 && number <= hours.lastDay && !closed.includes(day);
};

/** The next working day after this one. Gives up after a month, which no school closes for without saying. */
export function nextWorkingDay(day: string, hours: Hours, closed: readonly string[]) {
  let next = addDays(day, 1);
  for (let tries = 0; tries < 60 && !works(next, hours, closed); tries += 1) next = addDays(next, 1);
  return next;
}

/** "8.45 am" */
export function clockText(clock: string) {
  const minutes = minutesIn(clock);
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}.${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
}

/** Whether the office is open at a moment, and the words for it. */
export function officeState(at: number, hours: Hours, closed: readonly string[] = []): { open: boolean; text: string } {
  const { day, minute } = indiaClock(at);
  const today = works(day, hours, closed);
  if (today && minute >= minutesIn(hours.opens) && minute < minutesIn(hours.closes)) {
    return { open: true, text: `Office open until ${clockText(hours.closes)}` };
  }
  if (today && minute < minutesIn(hours.opens)) return { open: false, text: `Office opens at ${clockText(hours.opens)}` };
  const next = nextWorkingDay(day, hours, closed);
  const when = next === addDays(day, 1) ? "tomorrow" : weekdayName(next);
  return { open: false, text: `Office opens ${when} at ${clockText(hours.opens)}` };
}

/**
 * When a promised call is due: so many minutes of open office time after the moment given. An
 * enquiry sent in the evening is due an hour after the office next opens.
 */
export function callDue(at: number, hours: Hours, closed: readonly string[] = [], promise = 60) {
  const opens = minutesIn(hours.opens);
  const closes = minutesIn(hours.closes);
  let { day, minute } = indiaClock(at);
  // Seconds are kept, so an enquiry is never due a moment before its hour is up.
  const seconds = (at + INDIA) % 60_000;
  let left = promise;
  let extra = seconds;
  if (!works(day, hours, closed) || minute >= closes) {
    day = nextWorkingDay(day, hours, closed);
    minute = opens;
    extra = 0;
  } else if (minute < opens) {
    minute = opens;
    extra = 0;
  }
  while (minute + left > closes) {
    left -= closes - minute;
    day = nextWorkingDay(day, hours, closed);
    minute = opens;
  }
  return momentOf(day, minute + left) + extra;
}

/** "by 3.40 pm today", "by 9.45 am tomorrow", "by 9.45 am on Monday" */
export function dueText(due: number, now: number) {
  // To the next five minutes: a call is not promised to the minute.
  const step = 5 * 60_000;
  const { day, minute } = indiaClock(Math.ceil(due / step) * step);
  const today = indiaClock(now).day;
  const clock = clockText(`${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
  const when = day === today ? "today" : day === addDays(today, 1) ? "tomorrow" : `on ${weekdayName(day)}`;
  return `by ${clock} ${when}`;
}

/** Midnight in India on the day of a moment, for "today" and "this week" counts. */
export const startOfDay = (at: number) => at - ((at + INDIA) % DAY);

/** "3.12 pm today", "5.40 pm yesterday", "4.05 pm on Saturday, 26 December": when something arrived, in India. */
export function whenText(at: number, now: number) {
  const { day, minute } = indiaClock(at);
  const today = indiaClock(now).day;
  const clock = clockText(`${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
  if (day === today) return `${clock} today`;
  if (day === addDays(today, -1)) return `${clock} yesterday`;
  const date = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC", ...(day.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }) });
  return `${clock} on ${date.format(new Date(`${day}T00:00:00Z`))}`;
}
