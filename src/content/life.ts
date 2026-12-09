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

export const activitiesByStage: Array<{ classes: string; activities: string }> = [
  { classes: "LKG and UKG", activities: "Gymnastics, karate, yoga and dance" },
  {
    classes: "Grades 1 and 2",
    activities: "Gymnastics, chess, dance or yoga, and optional karate or taekwondo",
  },
  {
    classes: "Grades 3 to 8",
    activities: "Karate, taekwondo, silambam or archery; dance, chess, gymnastics or yoga; and horse riding",
  },
];

export const otherSports = ["Athletics (track and field)", "Badminton", "Basketball", "Table tennis", "Swimming", "Judo"];

export const events = [
  "Investiture Ceremony",
  "Yoga Day",
  "Sports Day (kindergarten)",
  "Founders Day",
  "Skill Expo",
  "Cultural Exchange Expo",
  "ASTRA",
  "ACE",
  "Charity Day",
  "Graduation Day (kindergarten)",
];
