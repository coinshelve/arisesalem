/** The enquiry book as stored. Never remembered between requests, and never written to logs. */
import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import type { Enquiry } from "@/lib/enquiry";
import { addToBook, changeLead, readBook, type Lead, type LeadChange } from "@/lib/leads";
import { changeDoc, readDoc } from "@/lib/store";

const FILE = "enquiries.json";

/** The stored shape is { leads: [...] }: read as a list, written back as one. */
type Book = { leads: Lead[] };
const read = (raw: unknown | null): Book => ({ leads: readBook(raw) });

/** Read once for each page drawn, however many of its parts ask. */
export const loadBook = cache(async () => readBook(await readDoc(FILE)));

export async function addLead(enquiry: Enquiry, now: Date) {
  const id = `${now.getTime().toString(36)}-${randomBytes(4).toString("hex")}`;
  await changeDoc(FILE, read, ({ leads }) => ({ leads: addToBook(leads, enquiry, now, id) }));
}

/** Changes one enquiry. False when it is no longer in the book. */
export async function updateLead(id: string, change: LeadChange) {
  const now = new Date();
  let found = false;
  await changeDoc(FILE, read, ({ leads }) => {
    found = leads.some((lead) => lead.id === id);
    return found ? { leads: leads.map((lead) => (lead.id === id ? changeLead(lead, change, now) : lead)) } : null;
  });
  return found;
}

/** Deletes enquiries for good. Returns how many were there. */
export async function deleteLeads(ids: readonly string[]) {
  let removed = 0;
  await changeDoc(FILE, read, ({ leads }) => {
    const kept = leads.filter((lead) => !ids.includes(lead.id));
    removed = leads.length - kept.length;
    return removed > 0 ? { leads: kept } : null;
  });
  return removed;
}
