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

/** Age in whole years on 31 May of the year the child starts. 31 May ends its month, so only the month of birth matters. */
function ageOn31May(birthYear: number, birthMonth: number, start: number) {
  return start - birthYear - (birthMonth >= 6 ? 1 : 0);
}

export type MapCell =
  | { kind: "class"; label: string; stage: StageKey }
  | { kind: "younger"; label: string }
  | { kind: "older"; label: string };

function cellFor(age: number, start: number): MapCell {
  if (age < firstAge) return { kind: "younger", label: `Pre KG from June ${start + firstAge - age}` };
  if (age > lastAge) return { kind: "older", label: "Past Grade 12" };
  return { kind: "class", label: classForAge(age), stage: stageForAge(age) };
}

export type MapRow = { year: number; early: MapCell; late: MapCell };

/**
 * One row for each birth year, youngest first, from the year of the youngest Pre KG child to
 * the year of the oldest in Grade 12. Each year splits at 31 May: children born from January
 * to May are a class ahead of those born from June to December.
 */
export function birthMap(start: number): MapRow[] {
  const rows: MapRow[] = [];
  for (let year = start - firstAge; year >= start - lastAge - 1; year -= 1) {
    rows.push({ year, early: cellFor(start - year, start), late: cellFor(start - year - 1, start) });
  }
  return rows;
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

/** Where a birthday falls across its half of the map row, from 0 to 1. */
export function pinPosition(month: number, day: number) {
  const along = month <= 5 ? (month - 1 + (day - 1) / 31) / 5 : (month - 6 + (day - 1) / 31) / 7;
  return Math.min(0.94, Math.max(0.06, along));
}
