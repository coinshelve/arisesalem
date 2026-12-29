/**
 * What the public pages read of the things the school changes for itself: its details, its
 * notices and special days, and its calendars. Each is one stored document (src/lib/store.ts),
 * remembered between page builds and read again the moment the admin panel saves it.
 */
import "server-only";
import { cache } from "react";
import { schoolYears } from "@/content/calendars";
import { pickCalendar, type SchoolYear } from "@/content/year";
import { readCalendars } from "@/lib/calendar";
import { addDays } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";
import { closedDays, readNotices, stripItems } from "@/lib/notices";
import { admittingYear, reachOf, readSettings } from "@/lib/settings";
import { readDoc, rememberedDoc } from "@/lib/store";

/** Each document's file name, and the tag its pages are rebuilt by. */
export const docs = {
  settings: { file: "settings.json", tag: "settings" },
  notices: { file: "notices.json", tag: "notices" },
  calendars: { file: "calendars.json", tag: "calendars" },
} as const;

const settingsDoc = rememberedDoc(docs.settings.file, docs.settings.tag);
const noticesDoc = rememberedDoc(docs.notices.file, docs.notices.tag);
const calendarsDoc = rememberedDoc(docs.calendars.file, docs.calendars.tag);

/** The school's details as it last saved them, or as src/content has them. */
export const loadSettings = cache(async () => readSettings(await settingsDoc()));

export const loadNotices = cache(async () => readNotices(await noticesDoc()));

/** Every published calendar: those typed in the panel, and those in src/content for years it has not. */
export const loadCalendars = cache(async (): Promise<SchoolYear[]> => {
  const stored = readCalendars(await calendarsDoc()).filter((year) => year.published);
  return [...stored, ...schoolYears.filter((year) => !stored.some((other) => other.startYear === year.startYear))];
});

/* The same three as stored this moment, for the admin panel. Never from memory. */
export const freshSettings = cache(async () => readSettings(await readDoc(docs.settings.file)));
export const freshNotices = cache(async () => readNotices(await readDoc(docs.notices.file)));
export const freshCalendars = cache(async () => readCalendars(await readDoc(docs.calendars.file)));

/** The calendar for a day, and how it stands to that day (src/content/year.ts). */
export const calendarOn = async (today: string) => pickCalendar(await loadCalendars(), today);

/** What the frame around every public page needs: how to reach the school, and what is on. */
export const loadFrame = cache(async () => {
  const today = todayInIndia();
  const [settings, notices, calendar] = await Promise.all([loadSettings(), loadNotices(), calendarOn(today)]);
  // Days the office is taken to be shut: closures the school has announced, and the calendar's holidays.
  const until = addDays(today, 40);
  const holidays = calendar.year.months.flatMap((month) =>
    month.days.filter((day) => day.kind === "holiday" && !day.week && day.on >= today && day.on <= until).map((day) => day.on),
  );
  return {
    today,
    settings,
    reach: reachOf(settings.contact),
    closed: [...new Set([...closedDays(notices, today), ...holidays])].sort(),
    strip: stripItems(notices, today),
    /** The June the year being admitted to starts in */
    start: admittingYear(settings, today),
  };
});
