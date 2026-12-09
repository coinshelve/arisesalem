/**
 * The 2025–26 school year, day by day, from the school handbook (disclosure document C2).
 * Each day comes from the month-by-month planner on pages 35 to 44. How long each
 * examination lasts comes from the summary on pages 28 to 30, which the planner marks only
 * on its first day. Where the two give different days, the planner is followed; the
 * differences are listed in docs/content-register.md.
 *
 * 2025–26 is the latest calendar the school has published. When the next one is out,
 * replace calendarYear, calendarMonths and the link to the PDF.
 */

export const calendarYear = "2025–26";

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
  /** The last day, for something that lasts several days (YYYY-MM-DD). */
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

export const calendarMonths: YearMonth[] = [
  {
    month: "2025-06",
    days: [
      { kind: "school", on: "2025-06-02", what: "School reopens for Grades 3 to 12" },
      { kind: "school", on: "2025-06-04", what: "Orientation, kindergarten to Grade 2" },
      { kind: "event", on: "2025-06-05", what: "Environment Day, Grades 10 to 12" },
      { kind: "holiday", on: "2025-06-07", what: "Bakrid" },
      { kind: "event", on: "2025-06-10", what: "World Day Against Child Labour" },
      { kind: "school", on: "2025-06-11", what: "School reopens for Pre KG to Grade 2" },
      { kind: "school", on: "2025-06-14", what: "Orientation for parents, Grades 3 to 8" },
      { kind: "event", on: "2025-06-18", what: "Student elections" },
      { kind: "event", on: "2025-06-21", what: "Yoga Day" },
      { kind: "event", on: "2025-06-25", what: "Investiture Ceremony" },
    ],
  },
  {
    month: "2025-07",
    days: [
      { kind: "holiday", on: "2025-07-06", what: "Muharram" },
      { kind: "exam", on: "2025-07-07", until: "2025-07-11", what: "Periodic Assessment 1" },
      { kind: "event", on: "2025-07-15", what: "Education Development Day, Kamarajar's birthday" },
      { kind: "meeting", on: "2025-07-19", what: "Parent–teacher meeting 1" },
      { kind: "event", on: "2025-07-26", what: "SLM (ADDA), Entrepreneur Club, Grades 3 to 8" },
      { kind: "event", on: "2025-07-30", what: "Friendship Day, kindergarten" },
    ],
  },
  {
    month: "2025-08",
    days: [
      { kind: "event", on: "2025-08-02", what: "Sports Day, kindergarten" },
      { kind: "holiday", on: "2025-08-03", what: "Aadi Perukku" },
      { kind: "event", on: "2025-08-08", what: "Local visit, kindergarten" },
      { kind: "holiday", on: "2025-08-15", what: "Independence Day" },
      { kind: "holiday", on: "2025-08-16", what: "Krishna Jayanthi" },
      { kind: "event", on: "2025-08-21", what: "Founders Day" },
      { kind: "event", on: "2025-08-22", what: "Field trip, Grades 1 and 2" },
      { kind: "holiday", on: "2025-08-27", what: "Vinayagar Chathurthi" },
      { kind: "event", on: "2025-08-30", what: "Skill Expo (Sports Day)" },
    ],
  },
  {
    month: "2025-09",
    days: [
      { kind: "event", on: "2025-09-04", what: "SLC 1" },
      { kind: "event", on: "2025-09-05", what: "Teachers' Day" },
      { kind: "holiday", on: "2025-09-05", what: "Milad-un-Nabi" },
      { kind: "event", on: "2025-09-12", what: "Community Helpers Day, kindergarten" },
      { kind: "exam", on: "2025-09-15", until: "2025-09-19", what: "Periodic Assessment 2" },
      { kind: "holiday", on: "2025-09-20", what: "Puratasi Saturday" },
      { kind: "meeting", on: "2025-09-27", what: "Parent–teacher meeting 2" },
      { kind: "event", on: "2025-09-30", what: "Cultural Exchange Expo" },
    ],
  },
  {
    month: "2025-10",
    days: [
      { kind: "holiday", on: "2025-10-01", what: "Ayudha Pooja and Saraswathi Pooja" },
      { kind: "holiday", on: "2025-10-02", what: "Gandhi Jayanthi and Vijayadasami" },
      { kind: "exam", on: "2025-10-08", until: "2025-10-17", what: "Term I examinations, mid-year" },
      { kind: "holiday", on: "2025-10-19", until: "2025-10-26", what: "Term I holidays" },
      { kind: "holiday", on: "2025-10-20", what: "Diwali" },
      { kind: "school", on: "2025-10-27", what: "Term II begins" },
      { kind: "meeting", on: "2025-10-30", what: "Parent–teacher meeting 3" },
    ],
  },
  {
    month: "2025-11",
    days: [
      { kind: "event", on: "2025-11-01", what: "ASTRA" },
      { kind: "school", on: "2025-11-01", week: 1, what: "Kindergarten registration opens for the next year" },
      { kind: "event", on: "2025-11-14", what: "Children's Day" },
      { kind: "event", on: "2025-11-15", what: "Cultural Expo" },
      { kind: "event", on: "2025-11-21", what: "Transport Day, kindergarten" },
      { kind: "school", on: "2025-11-22", week: 4, what: "Registration opens for the other classes" },
      { kind: "event", on: "2025-11-28", what: "Local visit, kindergarten to Grade 2" },
      { kind: "event", on: "2025-11-29", what: "Scientist Club" },
    ],
  },
  {
    month: "2025-12",
    days: [
      { kind: "exam", on: "2025-12-08", until: "2025-12-12", what: "Periodic Assessment 3" },
      { kind: "event", on: "2025-12-19", what: "Nutrition Day, kindergarten" },
      { kind: "meeting", on: "2025-12-20", what: "Parent–teacher meeting 4" },
      { kind: "event", on: "2025-12-20", what: "Math Club" },
      { kind: "event", on: "2025-12-23", what: "Christmas celebration" },
      { kind: "holiday", on: "2025-12-25", what: "Christmas" },
      { kind: "holiday", on: "2025-12-29", until: "2025-12-31", what: "Winter holidays, to 1 January" },
    ],
  },
  {
    month: "2026-01",
    days: [
      { kind: "holiday", on: "2026-01-01", what: "New Year's Day" },
      { kind: "school", on: "2026-01-02", what: "School reopens" },
      { kind: "event", on: "2026-01-10", what: "ACE, stage performances" },
      { kind: "holiday", on: "2026-01-14", what: "Pongal" },
      { kind: "holiday", on: "2026-01-15", what: "Thiruvalluvar Day" },
      { kind: "holiday", on: "2026-01-16", what: "Uzhavar Thirunal" },
      { kind: "holiday", on: "2026-01-26", what: "Republic Day" },
    ],
  },
  {
    month: "2026-02",
    days: [
      { kind: "holiday", on: "2026-02-01", what: "Thai Poosam" },
      { kind: "exam", on: "2026-02-02", until: "2026-02-06", what: "Periodic Assessment 4" },
      { kind: "meeting", on: "2026-02-14", what: "Parent–teacher meeting 5" },
      { kind: "event", on: "2026-02-14", what: "SLC 2" },
      { kind: "event", on: "2026-02-20", what: "Charity Day" },
      { kind: "event", on: "2026-02-20", what: "Field trip, kindergarten to Grade 2" },
      { kind: "event", on: "2026-02-28", what: "Graduation Day, kindergarten" },
    ],
  },
  {
    month: "2026-03",
    days: [
      { kind: "exam", on: "2026-03-09", until: "2026-03-17", what: "Term II examinations, end of year" },
      { kind: "holiday", on: "2026-03-19", until: "2026-03-31", what: "Term II holidays, until the Bridge Course on 1 April" },
      { kind: "holiday", on: "2026-03-19", what: "Ramzan" },
      { kind: "holiday", on: "2026-03-20", what: "Telugu New Year" },
      { kind: "meeting", on: "2026-03-28", what: "Parent–teacher meeting 6" },
      { kind: "holiday", on: "2026-03-31", what: "Mahavir Jayanthi" },
    ],
  },
];

/** Two rules from the handbook that shape every family's year. */
export const yearNotes: string[] = [
  "Fees are paid in three terms.",
  "Promotion to the next class needs 85% attendance across the year.",
];
