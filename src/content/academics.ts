/**
 * Academic stages and subjects as published on arisesalem.com
 * (prekg-kg2, grade1-5, grade6-10, grade11-12 and class-wise pages). The sports of each stage
 * also take in the activities by class from the school handbook 2025–26 (src/content/life.ts).
 */

export type StageSlug = "early-years" | "primary" | "secondary" | "senior-secondary";

/** A subject, with a few words more where the school gives them. */
export type Subject = string | { name: string; note: string };

/** What a stage is taught, sorted into the three parts of the school's 3S plan. */
export type Shelves = { studies: Subject[]; skills: Subject[]; sports: Subject[] };

export type Stage = {
  slug: StageSlug;
  name: string;
  grades: string;
  summary: string;
  shelves: Shelves;
};

export const stages: Stage[] = [
  {
    slug: "early-years",
    name: "Early Years",
    grades: "Pre KG, LKG and UKG",
    summary: "The Children's Hut, where learning happens through play, language, art and movement.",
    shelves: {
      studies: ["English", "Tamil", "Hindi", { name: "Numeracy", note: "Mathematics" }, "Environmental Awareness"],
      skills: ["Art and Craft", "Music and Dance", "Life Skills"],
      sports: ["Physical Education", "Playtime", "Yoga", "Gymnastics", "Karate"],
    },
  },
  {
    slug: "primary",
    name: "Primary School",
    grades: "Grades 1 to 5",
    summary: "Enquiry-based CBSE lessons with languages, science, computers, the arts and daily movement.",
    shelves: {
      studies: [
        "English",
        "Communicative English",
        "Tamil",
        "Hindi",
        "Mathematics",
        "Science",
        "Social Studies",
        "Computer Science",
        "General Awareness",
      ],
      skills: ["Art and Craft", { name: "Performing Arts", note: "Dance and music" }, "Library", "Life Skills", "Value Education"],
      sports: [
        "Physical Education",
        "Swimming",
        "Yoga",
        "Gymnastics",
        "Chess",
        "Karate or taekwondo",
        { name: "Silambam or archery", note: "From Grade 3" },
        { name: "Horse riding", note: "From Grade 3" },
      ],
    },
  },
  {
    slug: "secondary",
    name: "Middle and Secondary",
    grades: "Grades 6 to 10",
    summary: "Specialist teachers for each subject, with Artificial Intelligence, financial literacy and clubs.",
    shelves: {
      studies: [
        "English",
        "Communicative English",
        "Tamil or Hindi",
        "Mathematics",
        { name: "Science", note: "Physics, Chemistry, Biology" },
        { name: "Social Studies", note: "History, Civics, Geography, Economics" },
        "Computer Science",
      ],
      skills: [
        "Artificial Intelligence",
        "Multimedia and Digital Creativity",
        "Financial Literacy",
        "Work Experience",
        { name: "Performing Arts", note: "Dance, music, instruments" },
        "Library",
        "Clubs",
      ],
      sports: [
        "Physical Education",
        "Yoga",
        "Judo",
        { name: "Karate or taekwondo", note: "To Grade 8" },
        { name: "Silambam or archery", note: "To Grade 8" },
        { name: "Horse riding", note: "To Grade 8" },
      ],
    },
  },
  {
    slug: "senior-secondary",
    name: "Senior Secondary",
    grades: "Grades 11 and 12",
    summary: "Science, commerce and humanities groups, with NEET and JEE coaching.",
    shelves: { studies: [], skills: [], sports: [] },
  },
];

export const stageBySlug = Object.fromEntries(stages.map((s) => [s.slug, s])) as Record<StageSlug, Stage>;

/**
 * Subject groups from the senior secondary page. That page calls G3 an "Arts" stream while the
 * curriculum page calls the same subjects "Commerce"; see docs/content-register.md.
 */
export const seniorGroups: Array<{ group: string; stream: "Science" | "Commerce" | "Humanities"; subjects: string[] }> = [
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
