/**
 * Admission and school-day information from the school handbook 2025–26
 * (disclosure document C2). Dates and rules can change each year: confirm them
 * with the school before each admission season (docs/content-register.md).
 */

export const handbookNote = "These details are taken from the school handbook for 2025–26. Please confirm dates for the coming year with the school.";

export const ageRules: Array<{ grade: string; age: string }> = [
  { grade: "LKG", age: "4 years or older on or before 31 May" },
  { grade: "Grade 1", age: "6 years or older on or before 31 May" },
  { grade: "Higher classes", age: "Age rises correspondingly with each class" },
];

export const admissionSteps: Array<{ title: string; text: string; short: string }> = [
  {
    title: "Enquire",
    short: "Use the enquiry form, call, or message the school on WhatsApp with your child's class.",
    text: "Send the enquiry form, call, or message the school on WhatsApp with your child's intended grade.",
  },
  {
    title: "Visit the campus",
    short: "Walk through classrooms, laboratories and the ground, and ask your questions in person.",
    text: "The classrooms, laboratories and ground, with time for your questions in person.",
  },
  {
    title: "Register",
    short: "Kindergarten registration opens in the first week of November, other classes in the fourth week.",
    text: "Registration for kindergarten opens in the first week of November. Registration for other classes opens in the fourth week of November. A parent completes the form.",
  },
  {
    title: "Assessment",
    short: "No written test for LKG. Higher classes take an entrance test, subject to seats.",
    text: "Children take a pre-knowledge assessment. There is no written test for LKG. Places in higher classes depend on an entrance test and on seats being available.",
  },
  {
    title: "Documents",
    short: "Birth certificate, transfer certificate, the last mark list and a copy of the Aadhaar card.",
    text: "Submit the documents listed below. Admission to higher classes needs a transfer certificate from the previous school.",
  },
];

/** What follows the last step, from the 2025–26 calendar. */
export const firstDay = {
  title: "First day",
  short: "The year starts in early June: Grades 3 to 12 first, kindergarten to Grade 2 about a week later.",
};

export const admissionDocuments = [
  "Birth certificate",
  "Transfer certificate",
  "Progress report or mark list from the school last attended",
  "Copy of the child's Aadhaar card",
  "Any other document the school asks for",
];

export const feePayment = {
  terms: "School fees are paid in three terms.",
  methods: "Cash at the school counter, Google Pay, debit card, or bank transfer by NEFT or RTGS.",
  structureFile: "/assets/pdf/newpdf/C1. Fee Structure of the School.pdf",
};

export const calendarFile = "/assets/pdf/newpdf/C2. Annual Academic Calendar.pdf";

export const schoolDay: Array<{ label: string; value: string }> = [
  { label: "School hours", value: "8.40 am to 3.30 pm" },
  { label: "Kindergarten dispersal", value: "3.15 pm" },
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
  /** Beside the opening */
  opening: "early-years-teacher-and-children",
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
    photo: "karate-front-kick",
    href: "/life-at-arise/sports",
    link: "Sport at ARISE",
  },
];
