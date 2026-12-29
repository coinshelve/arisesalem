/**
 * The messages the office sends: to a parent who enquired, and to parents' groups when the school
 * is closed or a post goes up. Each is a start that can be changed in WhatsApp before sending.
 * Plain keyboard characters, so they read the same on every phone.
 */
import { addressOneLine, school } from "@/content/school";
import { longDay } from "@/lib/campaign";
import type { Lead } from "@/lib/leads";
import type { Notice } from "@/lib/notices";

/** What to write to a parent, by where their enquiry stands. */
export function replyTo(lead: Pick<Lead, "parentName" | "grade" | "kind" | "status" | "next">, hours: { time: string }) {
  const hello = `Hello ${lead.parentName}, this is ARISE International School, Salem.`;
  const about = lead.grade.startsWith("Not sure") ? "admission" : `admission to ${lead.grade}`;
  switch (lead.status) {
    case "tried":
      return `${hello} We tried to call you about ${about}. When would be a good time to speak?`;
    case "visit":
      return [
        `${hello} We look forward to seeing you${lead.next ? ` on ${longDay(lead.next)}` : ""}.`,
        `The school is at ${addressOneLine}. Directions: ${school.map.directionsHref}`,
        `The office is open ${hours.time}. If the day no longer suits you, please tell us here.`,
      ].join("\n\n");
    case "visited":
      return `${hello} Thank you for visiting us. If you have any question about ${about}, please ask it here.`;
    case "joined":
      return `${hello} Welcome to ARISE. If you need anything before the first day, please write to us here.`;
    case "called":
      return `${hello} Thank you for speaking with us about ${about}. If you have another question, please ask it here.`;
    default:
      return lead.kind === "visit"
        ? `${hello} Thank you for asking to visit us. Which day would suit you?`
        : `${hello} Thank you for your enquiry about ${about}. When would be a good time to call you?`;
  }
}

/** A notice or a closure, to forward to parents. */
export const noticeMessage = (notice: Pick<Notice, "title" | "text" | "href">, site: string) =>
  [`*ARISE International School*`, notice.title, notice.text, notice.href && (notice.href.startsWith("/") ? `${site}${notice.href}` : notice.href)]
    .filter(Boolean)
    .join("\n\n");

export const postMessage = (title: string, href: string) => `*${title}*\n\n${href}`;

/** WhatsApp with a message written and the person or group still to be chosen. */
export const shareLink = (message: string) => `https://wa.me/?text=${encodeURIComponent(message)}`;
