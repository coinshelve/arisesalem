/**
 * The words a WhatsApp link starts a parent's message with. The parent can change them before
 * sending. Written in plain keyboard characters, so they read the same on every phone.
 */

/** 2027 gives "2027-28", with a plain hyphen. */
const yearText = (start: number) => `${start}-${String(start + 1).slice(2)}`;

/** For links on every page, which are built once and so name no year. */
export const generalMessage = "Hello, I would like to know about admission to ARISE.";

/** What the WhatsApp block says from each part of the site, so the office knows what the question is about. */
const byPage: Array<[string, string]> = [
  ["/academics/early-years", "Hello, I would like to know about Pre KG, LKG and UKG at ARISE."],
  ["/academics/primary", "Hello, I would like to know about Grades 1 to 5 at ARISE."],
  ["/academics/secondary", "Hello, I would like to know about Grades 6 to 10 at ARISE."],
  ["/academics/senior-secondary", "Hello, I would like to know about Grades 11 and 12 at ARISE."],
  ["/academics", "Hello, I would like to know about the classes at ARISE."],
  ["/admissions/schedule-visit", "Hello, I would like to visit ARISE."],
  ["/campus", "Hello, I would like to visit ARISE."],
  ["/life-at-arise/sports", "Hello, I would like to know about sport at ARISE."],
  ["/life-at-arise", "Hello, I would like to know about activities at ARISE."],
  ["/school-day", "Hello, I have a question about school timings or the calendar."],
  ["/careers", "Hello, I would like to ask about working at ARISE."],
  ["/resources", "Hello, I have a question about school documents."],
];

export const pageMessage = (path: string) => byPage.find(([start]) => path === start || path.startsWith(`${start}/`))?.[1] ?? generalMessage;

/** A first question about admission, for a class when one is known. */
export function admissionMessage(start: number, className?: string) {
  return className
    ? `Hello, I would like to know about admission to ${className} at ARISE for ${yearText(start)}.`
    : `Hello, I would like to know about admission to ARISE for ${yearText(start)}.`;
}

export const seatMessage = (start: number, className: string) =>
  `Hello, I would like to ask about a seat in ${className} at ARISE for ${yearText(start)}.`;

export const openDayMessage = (title: string, day: string) => `Hello, I would like to come to the ${title} at ARISE on ${day}.`;

export const offerMessage = (title: string) => `Hello, I would like to know about this offer at ARISE: ${title}.`;
