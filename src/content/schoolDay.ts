/**
 * The bell schedule from the school handbook 2025–26 (disclosure document C2, page 2).
 * Times are India Standard Time, in 24-hour form. Confirm them with the school each
 * year (docs/content-register.md).
 */

export type BlockKind = "start" | "assembly" | "period" | "break" | "lunch" | "home" | "evening";

export type Block = { start: string; end: string; name: string; kind: BlockKind };

export const bellSchedule: Block[] = [
  { start: "08:40", end: "08:50", name: "School begins", kind: "start" },
  { start: "08:50", end: "09:05", name: "Assembly", kind: "assembly" },
  { start: "09:05", end: "09:45", name: "Period 1", kind: "period" },
  { start: "09:45", end: "10:25", name: "Period 2", kind: "period" },
  { start: "10:25", end: "11:05", name: "Period 3", kind: "period" },
  { start: "11:05", end: "11:15", name: "Break", kind: "break" },
  { start: "11:15", end: "11:55", name: "Period 4", kind: "period" },
  { start: "11:55", end: "12:35", name: "Period 5", kind: "period" },
  { start: "12:35", end: "13:05", name: "Lunch", kind: "lunch" },
  { start: "13:05", end: "13:45", name: "Period 6", kind: "period" },
  { start: "13:45", end: "14:25", name: "Period 7", kind: "period" },
  { start: "14:25", end: "14:35", name: "Break", kind: "break" },
  { start: "14:35", end: "15:15", name: "Period 8", kind: "period" },
  { start: "15:15", end: "15:30", name: "Home time", kind: "home" },
];

/** Saturdays add a ninth period and every class goes home at 4 pm. */
export const saturdayPeriod: Block = { start: "15:15", end: "16:00", name: "Period 9", kind: "period" };

/** Special classes for senior secondary students after the main school day. */
export const seniorEvening: Block = { start: "15:30", end: "17:15", name: "Senior secondary special class", kind: "evening" };

export const dispersal: Array<{ who: string; time: string }> = [
  { who: "Kindergarten", time: "3.15 pm" },
  { who: "Students who travel by van", time: "3.15 to 3.20 pm" },
  { who: "Students who walk home", time: "3.20 to 3.30 pm" },
  { who: "Saturdays, all classes", time: "4.00 pm" },
  { who: "Senior secondary special classes", time: "3.30 to 5.10 pm" },
];

export const dayStart = "08:40";
export const dayEnd = "17:15";

/** Minutes after midnight for an "HH:MM" time. */
export function minutesOf(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** "13:05" becomes "1.05 pm", the style used across the site. */
export function clockLabel(time: string | number) {
  const total = typeof time === "number" ? Math.round(time) : minutesOf(time);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const twelve = ((hours + 11) % 12) + 1;
  return `${twelve}.${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
}

/** Where a time falls across the drawn day, from 0 at 8.40 am to 1 at 5.15 pm. */
export function dayPosition(time: string | number) {
  const at = typeof time === "number" ? time : minutesOf(time);
  return (at - minutesOf(dayStart)) / (minutesOf(dayEnd) - minutesOf(dayStart));
}

export type DayMoment = {
  time: string;
  title: string;
  text: string;
  photo?: string;
  /** Shown in place of a photograph for short pauses in the day. */
  panel?: { big: string; small: string; tone: "yellow" | "leaf" | "blue" };
};

/** The school day as the home page tells it, one moment at a time. */
export const dayMoments: DayMoment[] = [
  {
    time: "08:40",
    title: "School begins",
    text: "The day runs from 8.40 am to 3.30 pm, Monday to Saturday, and assembly follows at 8.50 am.",
    photo: "campus-classroom-corridor",
  },
  {
    time: "08:50",
    title: "Assembly",
    text: "Theme-based assemblies open the day, with a common assembly for the school on Mondays.",
    photo: "student-leaders-house-flags",
  },
  {
    time: "09:05",
    title: "Periods one to three",
    text: "Lessons run in 40-minute periods. Six laboratories, including computer labs, are set aside for practical work.",
    photo: "biology-lab-microscopes",
  },
  {
    time: "11:05",
    title: "Short break",
    text: "Ten minutes away from the desk before the fourth period.",
    panel: { big: "10", small: "minutes", tone: "yellow" },
  },
  {
    time: "11:15",
    title: "Periods four and five",
    text: "English, Tamil, Hindi, mathematics, science and social studies run through the week, with computer science from Grade 1.",
    photo: "computer-lab-headphones",
  },
  {
    time: "12:35",
    title: "Lunch",
    text: "A 30-minute lunch break in the middle of the day.",
    panel: { big: "30", small: "minutes", tone: "leaf" },
  },
  {
    time: "13:05",
    title: "Afternoon periods",
    text: "Periods six to eight, with a ten-minute break at 2.25 pm. Physical education, yoga, art and music all have a place on the timetable.",
    photo: "yoga-kneeling-breathing",
  },
  {
    time: "15:15",
    title: "Home time",
    text: "Kindergarten leaves at 3.15 pm, van students between 3.15 and 3.20 pm, and students who walk home by 3.30 pm. On Saturdays a ninth period runs until 4 pm.",
    panel: { big: "3.15", small: "kindergarten first", tone: "blue" },
  },
  {
    time: "15:30",
    title: "Senior secondary stays on",
    text: "Students in Grades 11 and 12 have special classes from 3.30 to 5.10 pm.",
    photo: "physics-lab-group-practical",
  },
];
