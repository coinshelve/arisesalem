# Adding a new school year

The "School day and calendar" page (`/school-day`) shows the school year's calendar, day by day. Each year is its own file, so a new
year is a new file and one line in a list. No page code changes.

## How the site chooses the year

A school year runs from **1 June to 31 May**. The page shows the calendar for the year that today's
date (in India) falls in.

| Today | Calendars published | The page shows |
| --- | --- | --- |
| Any day in 2026–27 | 2025–26 and 2026–27 | 2026–27 |
| 1 June 2027 | 2026–27 only | 2026–27, with a notice: "The latest calendar the school has published is 2026–27. The 2027–28 calendar will appear here once the school publishes it." |
| 1 June 2027 | 2026–27 and 2027–28 | 2027–28, with the 2026–27 PDF still linked below |

So the site never shows a wrong year as if it were the current one. When the school is late with a
calendar, the page says so rather than guessing. The sentence above the calendar ("six assessment
windows, six parent–teacher meetings") is counted from the days, so it is right for every year.

That page is rebuilt once a day (`revalidate` in `src/app/school-day/page.tsx`), so the switch on
1 June needs no deploy. Adding a new calendar does need one.

## When the school sends the new calendar

1. Make the starting file (for 2027–28, the year it starts in is 2027):

   ```powershell
   npm run new-year -- 2027
   ```

   This writes `src/content/calendars/2027-28.ts` with June to March ready to fill in. It does not
   put the year live.

2. Fill in each month from the school's calendar. One line per day:

   ```ts
   { kind: "holiday", on: "2027-10-02", what: "Gandhi Jayanthi" },
   { kind: "exam", on: "2027-10-08", until: "2027-10-17", what: "Term I examinations, mid-year" },
   ```

   - `kind` is `exam`, `meeting`, `holiday`, `event` or `school` (the five colours in the key).
   - `until` is the last day of something that lasts several days, in the same month.
   - `week` (1 to 5) is for a date the school gives only as a week of the month.
   - Write holidays by name. The page adds the word "holiday" itself.
   - Where the school's own pages disagree, follow one and note the difference in
     `docs/content-register.md`, as for 2025–26.

3. Put the school's PDF in `public/assets/pdf/` as `calendar-2027-28.pdf` (or change `pdf` in the
   file to match). Check it first: **no Aadhaar numbers, thumbprints, personal addresses or phone
   numbers**, as with every document on the site.

4. In `src/content/calendars/index.ts`, import the file and add it to `schoolYears`:

   ```ts
   import { year202728 } from "./2027-28";
   // ...
   export const schoolYears: SchoolYear[] = [year202526, year202627, year202728];
   ```

5. Check, then deploy:

   ```powershell
   npm run build
   npm run test:site
   ```

   The build **stops with a plain message** if the file is not complete or has a mistake: a month
   missing or out of order, a day outside its month, days out of date order, a date that does not
   exist (31 September), an unknown `kind`, an `until` that is not after `on`. A half-finished year
   cannot go live by accident.

Earlier years stay in the list. Their PDFs are linked under the calendar, newest first.

## Other things that change every year

The calendar is the only part that picks its year by itself. These are still written by hand and
are listed in `docs/content-register.md` (item 6) to refresh when the new handbook arrives:

- Fee terms and the attendance rule (`notes` in each year's file).
- The bell schedule (`src/content/schoolDay.ts`) and the admission rules (`src/content/admissions.ts`).
- The mandatory public disclosure lists (`src/content/disclosure.ts`): replace the dated documents
  and board results each year.
- The admissions banner needs nothing: it works out the coming school year from today's date (from
  November, the year that starts next June).
