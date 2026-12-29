/**
 * CBSE mandatory public disclosure, transcribed from public-disclosure.html on arisesalem.com.
 * Do not edit figures without the school's written confirmation.
 * File paths are the same as on the previous website so existing links keep working.
 */

export type DisclosureDocument = {
  ref: string;
  title: string;
  file: string;
  /**
   * Set when the document is still served by the previous website because it shows
   * private personal details. Add a masked copy under public/assets/pdf before the
   * domain moves (README, "Moving the domain").
   */
  heldOnPreviousSite?: boolean;
};

const previousSite = "https://arisesalem.com";

/**
 * Part A as the CBSE asks for it. The Principal, the email address and the numbers are changed in
 * the admin panel (The school), so they are passed in rather than written here a second time.
 */
export const generalInformation = ({ principal, email, phones }: { principal: { name: string; qualifications: string }; email: string; phones: string[] }) => [
  { label: "Name of the school", value: "ARISE INTERNATIONAL SCHOOL OF EXCELLENCE", size: "wide" },
  { label: "Affiliation number", value: "1931587" },
  {
    label: "Complete address with PIN code",
    value: "ARISE INTERNATIONAL SCHOOL OF EXCELLENCE, PERUMAL MALAI ADIVARAM ROAD, KURANGU CHAVADI, SALEM 636 004, TAMIL NADU",
    size: "wide",
  },
  { label: "School code", value: "Not stated" },
  { label: "Principal name", value: principal.name },
  { label: "Principal qualification", value: principal.qualifications, size: "wide" },
  { label: "School email ID", value: email },
  { label: "Contact details (landline or mobile)", value: phones.join(" / "), size: "wide" },
];

export const documents: DisclosureDocument[] = [
  { ref: "B1", title: "Affiliation or upgradation letter and recent extension of affiliation", file: "/assets/pdf/ARISE CBSE APPROVAL.pdf" },
  {
    ref: "B2",
    title: "Trust, society or company registration or renewal certificate",
    file: `${previousSite}/assets/pdf/B-2 Trust Deed.pdf`,
    heldOnPreviousSite: true,
  },
  { ref: "B3", title: "No Objection Certificate (NOC) issued by the State Government", file: "/assets/pdf/B-3 NOC.pdf" },
  { ref: "B4", title: "Recognition and approval", file: "/assets/pdf/newpdf/B4. Recognization and Approval.pdf" },
  { ref: "B5", title: "Building stability and safety certificates (PWD)", file: "/assets/pdf/newpdf/B5. Arise Stability A,B,C,D,E and Safety Certificate PWD.pdf" },
  { ref: "B6", title: "Fire safety certificate", file: "/assets/pdf/newpdf/B6. Fire and Safety.pdf" },
  { ref: "B7", title: "Self certificate", file: "/assets/pdf/newpdf/B7, Self Certificate.pdf" },
  { ref: "B8", title: "Sanitary and water test certificates", file: "/assets/pdf/newpdf/B8. Sanitary and Water test certificate- Combined new.pdf" },
  { ref: "B9", title: "Lease document", file: `${previousSite}/assets/pdf/B9.pdf`, heldOnPreviousSite: true },
];

export const academicDocuments: DisclosureDocument[] = [
  { ref: "C1", title: "Fee structure of the school", file: "/assets/pdf/newpdf/C1. Fee Structure of the School.pdf" },
  { ref: "C2", title: "Annual academic calendar", file: "/assets/pdf/newpdf/C2. Annual Academic Calendar.pdf" },
  {
    ref: "C3",
    title: "School Management Committee (SMC)",
    file: `${previousSite}/assets/pdf/SMC Document.pdf`,
    heldOnPreviousSite: true,
  },
  { ref: "C4", title: "Parents Teachers Association (PTA) members", file: "/assets/pdf/newpdf/C4. List of Parents Teachers Association (PTA) Members.pdf" },
  { ref: "C5", title: "Board examination results, last three years as applicable", file: "/assets/pdf/newpdf/C5 Last Three-Year Result of the Board Examination as per Applicability.pdf" },
];

export const facultyDocument: DisclosureDocument = {
  ref: "D6",
  title: "Faculty details",
  file: "/assets/pdf/newpdf/D6. Faculty Details.pdf",
};

export const staff = {
  principal: 1,
  totalTeachers: 41,
  breakdown: [
    ["NTT", 5],
    ["PGT", 8],
    ["TGT", 10],
    ["PRT", 13],
    ["THT", 1],
    ["PET", 4],
  ] as Array<[string, number]>,
  teacherSectionRatio: "1:1.5",
  specialEducators: 2,
  counsellors: 1,
};

export type BoardResult = {
  year: string;
  registered: number | null;
  passed: number | null;
};

/** The results as first filed. Later years are added in the admin panel (The school, Board results). */
export const classTenResults: BoardResult[] = [
  { year: "March 2026", registered: 36, passed: 36 },
  { year: "March 2025", registered: 32, passed: 32 },
];

export const classTwelveResults: BoardResult[] = [
  { year: "March 2026", registered: 21, passed: 19 },
  { year: "March 2025", registered: null, passed: null },
];

export const infrastructure: Array<[string, string]> = [
  ["Total campus area", "8900 square metres"],
  ["Classrooms", "28 (47 square metres each)"],
  ["Laboratories, including computer labs", "6 (58 square metres each)"],
  ["Internet facility", "Yes"],
  ["Girls' toilets", "20"],
  ["Boys' toilets", "20"],
];

/** poster: the photograph on show until the film is played (src/content/photos.json) */
export const inspectionVideos = [
  { id: "5UrAKT2usRk", title: "School infrastructure", poster: "campus-science-laboratory" },
  { id: "2Ts7mgio_z8", title: "The complete inspection, 35 minutes", poster: "courtyard-exercise-class" },
];

export const encodeFile = (path: string) => encodeURI(path).replace(/,/g, "%2C");
