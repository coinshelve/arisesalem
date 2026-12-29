/**
 * Starts the calendar file for a new school year:  npm run new-year -- 2026   (for 2026–27)
 *
 * It writes src/content/calendars/<year>.ts with the ten months June to March ready to fill in,
 * and prints what to do next. It does not touch the list in calendars/index.ts: the new year goes
 * live only when you add it there, and the build refuses a file that is not complete.
 */
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const start = Number(process.argv[2]);
if (!Number.isInteger(start) || start < 2026 || start > 2100) {
  console.error("Say which year the school year starts in, for example:  npm run new-year -- 2026");
  process.exit(1);
}

const end = String(start + 1).slice(-2);
const label = `${start}-${end}`;
const file = join(process.cwd(), "src", "content", "calendars", `${label}.ts`);
if (existsSync(file)) {
  console.error(`${file} already exists. Nothing was changed.`);
  process.exit(1);
}

const months = [];
for (let number = 6; number <= 15; number += 1) {
  const year = number > 12 ? start + 1 : start;
  const month = String(((number - 1) % 12) + 1).padStart(2, "0");
  months.push(`    {
      month: "${year}-${month}",
      days: [
        // { kind: "event", on: "${year}-${month}-01", what: "..." },
      ],
    },`);
}

writeFileSync(
  file,
  `/**
 * The ${start}–${end} school year, day by day, from the school's published calendar.
 * kind is one of: "exam", "meeting", "holiday", "event", "school" (the key above the calendar).
 * on is YYYY-MM-DD; until (optional) is the last day of something lasting several days, in the same month;
 * week (1 to 5) is for a date the school gives only as a week of the month.
 * Write the wording as the school does. Say holidays by name: the page adds the word "holiday".
 */
import type { SchoolYear } from "../year";

export const year${start}${end}: SchoolYear = {
  startYear: ${start},
  /** The school's calendar for the year, put in public/assets/pdf/ . It must have no personal details. */
  pdf: "/assets/pdf/calendar-${label}.pdf",
  notes: [
    // "Fees are paid in three terms.",
  ],
  months: [
${months.join("\n")}
  ],
};
`,
);

console.log(`Created src/content/calendars/${label}.ts

Next:
  1. Fill in every month from the school's calendar, and put its PDF at public/assets/pdf/calendar-${label}.pdf
  2. In src/content/calendars/index.ts add:   import { year${start}${end} } from "./${label}";
     and put  year${start}${end},  in the schoolYears list
  3. npm run build   (it stops with a plain message if anything is missing or mistyped)
  4. Commit, push and deploy. On 1 June ${start} the School day and calendar page moves to this year by itself.
`);
