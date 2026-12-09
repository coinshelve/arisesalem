/**
 * Academic stages and subjects as published on arisesalem.com
 * (prekg-kg2, grade1-5, grade6-10, grade11-12 and class-wise pages).
 */

export type StageSlug = "early-years" | "primary" | "secondary" | "senior-secondary";

export type Stage = {
  slug: StageSlug;
  name: string;
  grades: string;
  summary: string;
  subjects: string[];
};

export const stages: Stage[] = [
  {
    slug: "early-years",
    name: "Early Years",
    grades: "Pre KG, LKG and UKG",
    summary: "The Children's Hut, where learning happens through play, language, art and movement.",
    subjects: [
      "English",
      "Tamil",
      "Hindi",
      "Numeracy (Mathematics)",
      "Environmental Awareness",
      "Art and Craft",
      "Music and Dance",
      "Physical Education (Yoga, Playtime)",
      "Life Skills",
    ],
  },
  {
    slug: "primary",
    name: "Primary School",
    grades: "Grades 1 to 5",
    summary: "Enquiry-based CBSE lessons with languages, science, computers, the arts and daily movement.",
    subjects: [
      "English",
      "Tamil",
      "Hindi",
      "Mathematics",
      "Science",
      "Social Studies",
      "Computer Science",
      "General Awareness",
      "Communicative English",
      "Art and Craft",
      "Performing Arts (Dance and Music)",
      "Swimming",
      "Yoga",
      "Physical Education",
      "Value Education",
      "Life Skills",
      "Library",
    ],
  },
  {
    slug: "secondary",
    name: "Middle and Secondary",
    grades: "Grades 6 to 10",
    summary: "Specialist teachers for each subject, with Artificial Intelligence, financial literacy and clubs.",
    subjects: [
      "English",
      "Tamil or Hindi",
      "Mathematics",
      "Science (Physics, Chemistry, Biology)",
      "Social Studies (History, Civics, Geography, Economics)",
      "Computer Science",
      "Communicative English",
      "Artificial Intelligence",
      "Multimedia and Digital Creativity",
      "Financial Literacy",
      "Work Experience",
      "Physical Education",
      "Yoga",
      "Performing Arts (Dance, Music, Instrumental)",
      "Judo",
      "Library",
      "Clubs",
    ],
  },
  {
    slug: "senior-secondary",
    name: "Senior Secondary",
    grades: "Grades 11 and 12",
    summary: "Science, commerce and humanities groups, with NEET and JEE coaching.",
    subjects: [
      "English",
      "Mathematics or Applied Mathematics",
      "Physics",
      "Chemistry",
      "Biology",
      "Accountancy",
      "Business Studies",
      "Economics",
      "Computer Science or Informatics Practices",
      "Psychology (optional)",
      "Health and Physical Education",
    ],
  },
];

export const stageBySlug = Object.fromEntries(stages.map((s) => [s.slug, s])) as Record<StageSlug, Stage>;

/** Class-wise subject lists exactly as grouped on the school's curriculum page. */
export const classWiseCurriculum: Array<{ title: string; grades: string; subjects: string[] }> = [
  { title: "Kindergarten", grades: "Pre KG, LKG, UKG", subjects: stageBySlug["early-years"].subjects },
  { title: "Junior School", grades: "Grades 1 to 5", subjects: stageBySlug.primary.subjects },
  { title: "Middle School", grades: "Grades 6 to 10", subjects: stageBySlug.secondary.subjects },
  {
    title: "Senior School, Science stream",
    grades: "Grades 11 and 12",
    subjects: [
      "English",
      "Mathematics",
      "Physics",
      "Chemistry",
      "Biology",
      "Computer Science or Informatics Practices",
      "Psychology (optional)",
      "Health and Physical Education",
    ],
  },
  {
    title: "Senior School, Commerce stream",
    grades: "Grades 11 and 12",
    subjects: [
      "English",
      "Mathematics or Applied Mathematics",
      "Business Studies",
      "Accountancy",
      "Economics",
      "Computer Science or Informatics Practices",
      "Psychology (optional)",
      "Health and Physical Education",
    ],
  },
];

/**
 * Subject groups from the senior secondary page. That page calls G3 an "Arts" stream while the
 * curriculum page calls the same subjects "Commerce"; see docs/content-register.md.
 */
export const seniorGroups: Array<{ group: string; stream: string; subjects: string[] }> = [
  { group: "G1 and G1A", stream: "Science", subjects: ["Physics", "Chemistry", "Mathematics", "Biology or Computer Science"] },
  { group: "G2", stream: "Science", subjects: ["Physics", "Chemistry", "Biology", "Computer Science"] },
  { group: "G3 and G3A", stream: "Commerce", subjects: ["Economics", "Accountancy", "Business Studies", "Computer Science or Mathematics"] },
  { group: "G4", stream: "Humanities", subjects: ["Sociology", "Psychology", "Economics", "Business Studies"] },
];

export const enquiryGrades = [
  "Pre KG",
  "LKG",
  "UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];
