/**
 * Activities, clubs and events as listed in the school handbook 2025–26 and on the
 * previous website.
 */

export const clubs: Array<{ name: string; note?: string }> = [
  { name: "Literary Club", note: "English, Tamil, Hindi and Arabic" },
  { name: "Maths Club" },
  { name: "Scientist Club" },
  { name: "Eco Club" },
  { name: "Startup Club" },
  { name: "Entrepreneur Club" },
  { name: "ADDA", note: "Anti Drug and Dowry Association" },
];

export const skillProgrammes = [
  "Artificial intelligence",
  "Machine learning",
  "Blockchain technology",
  "Coding",
  "Digital marketing",
  "Global digital commerce and market awareness",
  "Sustainable practice",
  "Communication skills",
];

/**
 * Sport and movement by class, from the handbook. Each entry is listed once, at the class where
 * it starts; the classes after it keep it. `optional` is what the handbook marks as a choice for
 * Grades 1 and 2.
 */
export const activityYears = [
  { classes: "LKG and UKG", adds: ["Gymnastics", "Yoga", "Dance", "Karate"] },
  { classes: "Grades 1 and 2", adds: ["Chess", "Taekwondo"], optional: ["Karate", "Taekwondo"] },
  { classes: "Grades 3 to 8", adds: ["Silambam", "Archery", "Horse riding"] },
] as const satisfies ReadonlyArray<{ classes: string; adds: readonly string[]; optional?: readonly string[] }>;

export const otherSports = ["Athletics", "Badminton", "Basketball", "Table tennis", "Swimming", "Judo"];

/**
 * The events listed in the handbook. `day` is how the calendar names the same event, where that
 * differs, so a page can say which month it falls in (src/content/calendars).
 */
export const events: Array<{ name: string; day?: string; for?: string }> = [
  { name: "Yoga Day" },
  { name: "Investiture Ceremony" },
  { name: "Sports Day", day: "Sports Day, kindergarten", for: "Kindergarten" },
  { name: "Founders Day" },
  { name: "Skill Expo", day: "Skill Expo (Sports Day)" },
  { name: "Cultural Exchange Expo" },
  { name: "ASTRA" },
  { name: "ACE", day: "ACE, stage performances", for: "Stage performances" },
  { name: "Charity Day" },
  { name: "Graduation Day", day: "Graduation Day, kindergarten", for: "Kindergarten" },
];
