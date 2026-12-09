/**
 * The shape of a school year, from the 2025–26 calendar in the school handbook
 * (disclosure document C2, pages 28 to 30). Dates change every year, so only months
 * are shown. The current calendar is document C2 in the public disclosure.
 */

export type YearItemKind = "event" | "assessment" | "meeting" | "holiday" | "admission";

export type YearMonth = {
  month: string;
  items: Array<{ kind: YearItemKind; text: string }>;
};

/** Each kind of date, with the short tag printed beside it on the calendar. */
export const yearKinds: Array<{ kind: YearItemKind; label: string; tag: string }> = [
  { kind: "event", label: "Events and celebrations", tag: "Event" },
  { kind: "assessment", label: "Assessments and examinations", tag: "Assessment" },
  { kind: "meeting", label: "Parent–teacher meetings", tag: "Meeting" },
  { kind: "holiday", label: "Holidays", tag: "Holiday" },
  { kind: "admission", label: "Admissions", tag: "Admissions" },
];

export const schoolYear: YearMonth[] = [
  {
    month: "June",
    items: [
      { kind: "event", text: "School reopens, Grades 3 to 12 first and kindergarten to Grade 2 about a week later" },
      { kind: "event", text: "Yoga Day" },
      { kind: "event", text: "Investiture Ceremony" },
    ],
  },
  {
    month: "July",
    items: [
      { kind: "assessment", text: "Periodic Assessment 1" },
      { kind: "event", text: "Education Development Day" },
      { kind: "meeting", text: "First parent–teacher meeting" },
    ],
  },
  {
    month: "August",
    items: [
      { kind: "event", text: "Sports Day for kindergarten" },
      { kind: "event", text: "Independence Day" },
      { kind: "event", text: "Founders Day" },
      { kind: "event", text: "Skill Expo" },
    ],
  },
  {
    month: "September",
    items: [
      { kind: "event", text: "Teachers' Day" },
      { kind: "assessment", text: "Periodic Assessment 2" },
      { kind: "meeting", text: "Second parent–teacher meeting" },
      { kind: "event", text: "Cultural Exchange Expo" },
    ],
  },
  {
    month: "October",
    items: [
      { kind: "assessment", text: "Term I examinations" },
      { kind: "holiday", text: "Term I holidays, about a week" },
    ],
  },
  {
    month: "November",
    items: [
      { kind: "meeting", text: "Third parent–teacher meeting" },
      { kind: "event", text: "Children's Day" },
      { kind: "event", text: "Transport Day for kindergarten" },
      { kind: "admission", text: "Registration opens: kindergarten in the first week, other classes in the fourth week" },
    ],
  },
  {
    month: "December",
    items: [
      { kind: "assessment", text: "Periodic Assessment 3" },
      { kind: "meeting", text: "Fourth parent–teacher meeting" },
      { kind: "event", text: "Christmas celebration" },
      { kind: "holiday", text: "Winter holidays" },
    ],
  },
  {
    month: "January",
    items: [
      { kind: "event", text: "ACE stage performances" },
      { kind: "event", text: "Republic Day" },
    ],
  },
  {
    month: "February",
    items: [
      { kind: "assessment", text: "Periodic Assessment 4" },
      { kind: "meeting", text: "Fifth parent–teacher meeting" },
      { kind: "event", text: "Charity Day" },
      { kind: "event", text: "Graduation Day for kindergarten" },
    ],
  },
  {
    month: "March",
    items: [
      { kind: "assessment", text: "Term II examinations" },
      { kind: "meeting", text: "Sixth parent–teacher meeting" },
      { kind: "holiday", text: "Term II holidays" },
    ],
  },
];

/** Two rules from the handbook that shape every family's year. */
export const yearNotes: string[] = [
  "Fees are paid in three terms.",
  "Promotion to the next class needs 85% attendance across the year.",
];
