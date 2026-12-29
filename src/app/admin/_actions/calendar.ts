"use server";

import { failed, invalid, publish, saving, type Saved } from "./saving";
import { calendarLimits, checkRows, monthsFrom, readCalendar, readCalendars, type CalendarRow } from "@/lib/calendar";
import { list, record } from "@/lib/settings";
import { docs } from "@/lib/site";
import { changeDoc } from "@/lib/store";

const read = (raw: unknown | null) => ({ years: readCalendars(raw) });

/** The home page, the calendar page and the office hours all read the calendar, so every page is rebuilt. */
const publishCalendars = () => publish({ tags: [docs.calendars.tag], paths: [["/", "layout"]] });

/** Saves one school year's calendar from its rows, as a draft or published. */
export async function saveCalendarAction(draft: unknown): Promise<Saved<{ published: boolean }>> {
  return saving<{ published: boolean }>("the calendar", async () => {
    const data = record(draft);
    const startYear = Number(data.startYear);
    const rows = list(data.rows)
      .slice(0, calendarLimits.days)
      .map((value) => {
        const row = record(value);
        const on = typeof row.on === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.on) ? row.on : "";
        return { kind: row.kind, on, until: String(row.until ?? ""), what: String(row.what ?? ""), week: row.week, last: row.last } as CalendarRow;
      });
    const problems = checkRows(rows, startYear);
    const dated = rows.filter((row) => row.on);
    if (data.published === true && dated.length === 0) problems.rows = "Give at least one entry its date before publishing.";
    if (Object.keys(problems).length > 0) return invalid(problems);
    const calendar = readCalendar({
      startYear,
      pdf: data.pdf,
      notes: data.notes,
      months: monthsFrom(startYear, dated.map((row) => ({ ...row, until: row.until || undefined }))),
      waiting: rows.filter((row) => !row.on),
      published: data.published === true,
      savedAt: new Date().toISOString(),
    });
    if (!calendar) return failed("That school year could not be read. Reload the page and try again.");
    await changeDoc(docs.calendars.file, read, ({ years }) => ({ years: [calendar, ...years.filter((year) => year.startYear !== startYear)] }));
    publishCalendars();
    return { status: "saved", published: calendar.published };
  });
}

/** Deletes a calendar typed in the panel. One written in the code shows again in its place, if there is one. */
export async function deleteCalendarAction(startYear: number): Promise<Saved> {
  return saving("the calendar", async () => {
    await changeDoc(docs.calendars.file, read, ({ years }) => ({ years: years.filter((year) => year.startYear !== startYear) }));
    publishCalendars();
    return { status: "saved" };
  });
}
