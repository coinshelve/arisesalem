/**
 * Which class a child joins, from the age rule in the school handbook: four or older on or
 * before 31 May for LKG and six or older for Grade 1, a year more for each class after that.
 * The handbook gives no age for Pre KG. Three by 31 May, a year below LKG, follows the same
 * pattern, and the finder says the admissions office confirms it.
 *
 * Plain functions with no browser code, so the pages can use them while they are built.
 */

/** Age on 31 May for Pre KG, the youngest class, and for Grade 12, the oldest. */
export const firstAge = 3;
export const lastAge = 17;

export type StageKey = "early" | "primary" | "secondary" | "senior";

/** The four stages of the school (src/content/academics.ts), by the class ages they cover. */
export const stageNames: Array<{ key: StageKey; name: string }> = [
  { key: "early", name: "Early Years" },
  { key: "primary", name: "Primary School" },
  { key: "secondary", name: "Middle and Secondary" },
  { key: "senior", name: "Senior Secondary" },
];

/** The stage a class belongs to, from its name as the enquiry form lists it ("Pre KG", "Grade 4"). */
export function stageOfGrade(grade: string): StageKey {
  if (grade === "Pre KG" || grade === "LKG" || grade === "UKG") return "early";
  const number = Number(grade.replace("Grade ", ""));
  if (number <= 5) return "primary";
  if (number <= 10) return "secondary";
  return "senior";
}

export function classForAge(age: number) {
  if (age === 3) return "Pre KG";
  if (age === 4) return "LKG";
  if (age === 5) return "UKG";
  return `Grade ${age - 5}`;
}

function stageForAge(age: number): StageKey {
  if (age <= 5) return "early";
  if (age <= 10) return "primary";
  if (age <= 15) return "secondary";
  return "senior";
}

/**
 * The school year a family is most likely choosing. Registration for the next year opens in
 * November, so from then on it is the year that starts next June; before that it is the year
 * that starts, or is already running, from this June. `today` is YYYY-MM-DD.
 */
export function admissionYear(today: string) {
  const [year, month] = today.split("-").map(Number);
  return month >= 11 ? year + 1 : year;
}

/** 2027 gives "2027–28". */
export const schoolYearLabel = (start: number) => `${start}–${String(start + 1).slice(2)}`;

/** Registration runs from November until school starts in June: the months in which families are choosing. */
export function inAdmissionSeason(today: string) {
  const month = Number(today.split("-")[1]);
  return month >= 11 || month <= 5;
}

/**
 * What the year being admitted to is called on the page: "June 2027" while registration for it
 * is running, "2027–28" once that school year has begun. The space in "June 2027" does not break.
 */
export const seasonName = (today: string, start: number) =>
  inAdmissionSeason(today) ? `June\u00a0${start}` : schoolYearLabel(start);

/** Age in whole years on 31 May of the year the child starts. 31 May ends its month, so only the month of birth matters. */
function ageOn31May(birthYear: number, birthMonth: number, start: number) {
  return start - birthYear - (birthMonth >= 6 ? 1 : 0);
}

export type LadderStep = {
  grade: string;
  /** Age on 31 May of the year the class starts */
  age: number;
  stage: StageKey;
  /** The class takes children born from 1 June of `bornFrom` to 31 May of `bornTo` */
  bornFrom: number;
  bornTo: number;
};

/**
 * Every class from Pre KG to Grade 12 for the school year starting in June of `start`, each with the
 * birth dates it takes. A class is a year of age on 31 May, so its children were born from 1 June of
 * the year before to 31 May of the year their age says.
 */
export function classLadder(start: number): LadderStep[] {
  const steps: LadderStep[] = [];
  for (let age = firstAge; age <= lastAge; age += 1) {
    steps.push({ grade: classForAge(age), age, stage: stageForAge(age), bornFrom: start - age - 1, bornTo: start - age });
  }
  return steps;
}

export type Placement =
  | { state: "invalid"; text: string }
  | {
      state: "class" | "younger" | "older";
      /** The class, or Pre KG for a child too young to start this time */
      grade: string;
      /** The June the child would start */
      start: number;
      year: number;
      month: number;
      day: number;
    };

/** Places a child born on `birth` (YYYY-MM-DD) for the year starting in June of `start`. */
export function placeChild(birth: string, start: number, today: string): Placement {
  const [year, month, day] = birth.split("-").map(Number);
  if (!year || !month || !day) return { state: "invalid", text: "The date of birth is not complete." };
  if (birth > today) return { state: "invalid", text: "That date has not come yet." };

  const age = ageOn31May(year, month, start);
  if (age < firstAge) return { state: "younger", grade: "Pre KG", start: start + firstAge - age, year, month, day };
  if (age > lastAge) return { state: "older", grade: "Grade 12", start, year, month, day };
  return { state: "class", grade: classForAge(age), start, year, month, day };
}
