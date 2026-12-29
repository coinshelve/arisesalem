/**
 * The school year families are choosing, worked out from the date, so no page needs a year typed
 * into it. Plain functions with no browser code, so the pages can use them while they are built.
 */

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
function inAdmissionSeason(today: string) {
  const month = Number(today.split("-")[1]);
  return month >= 11 || month <= 5;
}

/**
 * What the year being admitted to is called on the page: "June 2027" while registration for it
 * is running, "2027–28" once that school year has begun. The space in "June 2027" does not break.
 */
export const seasonName = (today: string, start: number) =>
  inAdmissionSeason(today) ? `June\u00a0${start}` : schoolYearLabel(start);
