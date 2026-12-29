"use server";

import { refresh } from "next/cache";
import { failed, saving, type Saved } from "./saving";
import { deleteLeads, updateLead } from "@/lib/lead-store";
import { sendTest, type RouteReport } from "@/lib/deliver";
import type { LeadChange } from "@/lib/leads";

const idPattern = /^[a-z0-9-]{6,40}$/;

/** What came of a call, a note, or the next date for one parent. */
export async function changeLeadAction(id: string, change: LeadChange): Promise<Saved> {
  return saving("an enquiry", async () => {
    if (!idPattern.test(String(id))) return failed("That enquiry could not be found.");
    const { status, note, next } = change ?? {};
    const found = await updateLead(id, { status, note, next });
    refresh();
    return found ? { status: "saved" } : failed("That enquiry is no longer in the book. Someone may have deleted it.");
  });
}

export async function deleteLeadsAction(ids: string[]): Promise<Saved<{ count: number }>> {
  return saving<{ count: number }>("a deletion", async () => {
    const wanted = (Array.isArray(ids) ? ids : []).filter((id) => idPattern.test(String(id)));
    const count = await deleteLeads(wanted);
    refresh();
    return { status: "saved", count };
  });
}

/** Sends one made-up enquiry by email, WhatsApp and the sheet, to see that each arrives. It is not put in the book. */
export async function sendTestAction(): Promise<Saved<{ routes: RouteReport[] }>> {
  return saving<{ routes: RouteReport[] }>("the test enquiry", async () => ({ status: "saved", routes: await sendTest() }));
}
