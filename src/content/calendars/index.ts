/**
 * The school-year calendars written in the code. New ones are normally typed in the admin panel,
 * and one saved there for the same year is shown instead of the one here (src/lib/site.ts). To add
 * one here, create its file (run `npm run new-year -- 2026` for a ready-made one), then add it to
 * the list below. The build stops with a plain message if the file is not complete. See
 * docs/new-school-year.md.
 */
import { checkSchoolYear, type SchoolYear } from "../year";
import { year202526 } from "./2025-26";

export const schoolYears: SchoolYear[] = [
  year202526,
  // add the next year here
];

schoolYears.forEach(checkSchoolYear);
