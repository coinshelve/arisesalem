/**
 * Day-to-day rules families look up, from the school handbook 2025–26 (disclosure document C2).
 * Confirm them with the school each year (docs/content-register.md).
 */
export const schoolRules: Array<{ title: string; key: string; text: string }> = [
  {
    title: "Attendance",
    key: "85%",
    text: "Needed for promotion to the next class. For leave, write to the class teacher first; medical leave needs to be supported.",
  },
  {
    title: "Uniform",
    key: "Wed and Sat",
    text: "Sports uniform on these two days, the regular uniform on the others. The identity card is worn every day.",
  },
  {
    title: "Phones and devices",
    key: "Not allowed",
    text: "Mobile phones and electronic devices stay at home. Students speak English on campus.",
  },
  {
    title: "Transfer certificate",
    key: "Before 31 March",
    text: "Ask the Principal in writing by this date, and give the application form to the office two weeks ahead. Dues are cleared first.",
  },
];

/** When the Principal meets parents: 3.30 pm to 4.30 pm, by appointment. */
export const principalWeek: Array<{ day: string; classes: string; open: boolean }> = [
  { day: "Monday", classes: "No visitors", open: false },
  { day: "Tuesday", classes: "Grades 10, 11 and 12", open: true },
  { day: "Wednesday", classes: "LKG, UKG and Grades 1 to 5", open: true },
  { day: "Thursday", classes: "Grades 6 to 9", open: true },
  { day: "Friday", classes: "No visitors", open: false },
  { day: "Saturday", classes: "All classes", open: true },
];
