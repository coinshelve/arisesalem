/**
 * The words a WhatsApp link starts a parent's message with. The parent can change them before
 * sending. Written in plain keyboard characters, so they read the same on every phone.
 */

/** 2027 gives "2027-28", with a plain hyphen. */
const yearText = (start: number) => `${start}-${String(start + 1).slice(2)}`;

/** For links on every page, which are built once and so name no year. */
export const generalMessage = "Hello, I would like to know about admission to ARISE.";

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
