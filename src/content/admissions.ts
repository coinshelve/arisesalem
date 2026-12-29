/**
 * Admission and school-day information from the school handbook 2025–26
 * (disclosure document C2). Dates and rules can change each year: confirm them
 * with the school before each admission season (docs/content-register.md).
 */

export const handbookNote = "These details are taken from the school handbook for 2025–26. Please confirm dates for the coming year with the school.";

/** How admission works, in the school's own five headings. */
export const admissionSteps = [
  "Enquire",
  "We will call you",
  "Book your appointment for a campus visit",
  "Understand the vision of ARISE",
  "Registration",
];

/**
 * The two figures under the admissions banner, as the school asked for them. Class 10: every
 * candidate passed in March 2025 and March 2026 (src/content/disclosure.ts). The sports figure is
 * the school's own (docs/content-register.md).
 */
export const admissionStats = [
  { figure: "100%", label: "Class 10 results" },
  { figure: "15+", label: "Sports with trainers" },
];

export const schoolDay: Array<{ label: string; value: string }> = [
  { label: "School hours", value: "8.40 am to 3.30 pm" },
  { label: "Kindergarten home time", value: "3.15 pm" },
  { label: "Saturdays", value: "Until 4.00 pm" },
  { label: "Senior secondary evening classes", value: "3.30 pm to 5.10 pm" },
];

export const principalAppointments: Array<{ day: string; classes: string }> = [
  { day: "Tuesday", classes: "Grades 10, 11 and 12" },
  { day: "Wednesday", classes: "LKG, UKG and Grades 1 to 5" },
  { day: "Thursday", classes: "Grades 6 to 9" },
  { day: "Saturday", classes: "All classes, by prior appointment" },
  { day: "Monday and Friday", classes: "No visitors" },
];

/**
 * Photographs on the Admissions page, by id (src/content/photos.json). Change an id here to
 * change the photograph: nothing else needs editing.
 */
export const admissionsPhotos = {
  /** Beside the two figures under the banner */
  opening: "physics-lab-four-students",
  sport: "karate-guard-position",
  /** The closing invitation */
  closing: "sports-torch-handover",
};

/**
 * Studies, Skills and Sports in brief, for a parent who arrives on the Admissions page first.
 * The same facts as the home page: stage pages and the school handbook 2025–26.
 */
export const weekAtArise: Array<{ name: string; text: string; photo: string; href: string; link: string }> = [
  {
    name: "Studies",
    text: "Kindergarten uses Montessori methods, Grades 1 to 5 follow the CBSE-based LEAD curriculum, and Grades 6 to 12 use NCERT textbooks.",
    photo: "chemistry-lab-two-students",
    href: "/academics",
    link: "The academic stages",
  },
  {
    name: "Skills",
    text: "Coding, art and craft, music and the school band, Model United Nations and science expo projects sit alongside lessons.",
    photo: "science-expo-models",
    href: "/life-at-arise/clubs-and-skills",
    link: "Clubs and skills",
  },
  {
    name: "Sports",
    text: "Karate, taekwondo, silambam, gymnastics, yoga, chess and athletics, with archery and horse riding for Grades 3 to 8.",
    photo: "silambam-class-under-trees",
    href: "/life-at-arise/sports",
    link: "Sport at ARISE",
  },
];
