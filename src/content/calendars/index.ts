/**
 * Every school-year calendar the school has published. To add one, create its file (run
 * `npm run new-year -- 2026` for a ready-made one), then add it to the list below. The build stops
 * with a plain message if the new file is not complete. See docs/new-school-year.md.
 */
import { checkSchoolYear, pickCalendar, type SchoolYear } from "../year";
import { year202526 } from "./2025-26";

export const schoolYears: SchoolYear[] = [
  year202526,
  // add the next year here
];

schoolYears.forEach(checkSchoolYear);

/** The calendar to show on a given day, today's date in India as YYYY-MM-DD. */
export const calendarFor = (today: string) => pickCalendar(schoolYears, today);
