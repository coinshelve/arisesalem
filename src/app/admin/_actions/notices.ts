"use server";

import { randomBytes } from "node:crypto";
import { failed, invalid, publish, saving, type Saved } from "./saving";
import { isDay } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";
import { checkNotice, noticeLimits, readNotice, readNotices, readSpecialDay, type Notice, type SpecialDay } from "@/lib/notices";
import { line, record } from "@/lib/settings";
import { docs } from "@/lib/site";
import { changeDoc } from "@/lib/store";

/** The strip stands on every public page, so every one of them is rebuilt. */
const publishNotices = () => publish({ tags: [docs.notices.tag], paths: [["/", "layout"]] });

const newId = (kind: string) => `${kind}-${Date.now().toString(36)}-${randomBytes(2).toString("hex")}`;

export async function saveNoticeAction(draft: unknown): Promise<Saved<{ notice: Notice }>> {
  return saving<{ notice: Notice }>("a notice", async () => {
    const today = todayInIndia();
    const problems = checkNotice(draft, today);
    if (Object.keys(problems).length > 0) return invalid(problems);
    const data = record(draft);
    const notice = readNotice({ ...data, id: data.id || newId("notice") });
    if (!notice) return failed("That notice could not be read. Reload the page and try again.");
    let full = false;
    await changeDoc(docs.notices.file, readNotices, (current) => {
      // Those that ended more than a month ago have done their work.
      const kept = current.notices.filter((other) => other.id !== notice.id && other.until >= monthBefore(today));
      full = kept.length >= noticeLimits.notices;
      return full ? null : { ...current, notices: [notice, ...kept] };
    });
    if (full) return failed("There are too many notices already. Take one down first.");
    publishNotices();
    return { status: "saved", notice };
  });
}

function monthBefore(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 31);
  return date.toISOString().slice(0, 10);
}

export async function removeNoticeAction(id: string): Promise<Saved> {
  return saving("a notice", async () => {
    await changeDoc(docs.notices.file, readNotices, (current) =>
      current.notices.some((notice) => notice.id === id) ? { ...current, notices: current.notices.filter((notice) => notice.id !== id) } : null,
    );
    publishNotices();
    return { status: "saved" };
  });
}

/** Switches a special day on or off, sets its date or its greeting, or adds one of the school's own. */
export async function saveSpecialDayAction(draft: unknown): Promise<Saved<{ day: SpecialDay }>> {
  return saving<{ day: SpecialDay }>("a special day", async () => {
    const data = record(draft);
    const own = !data.id;
    if (own && !line(data.name, noticeLimits.name)) return invalid({ name: "Give the day a name." });
    if (own && !data.yearly && !isDay(data.date)) return invalid({ date: "Choose its date." });
    const day = readSpecialDay({ ...data, id: data.id || newId("day") });
    if (!day) return failed("That day could not be read. Reload the page and try again.");
    if (day.on && !day.yearly && !day.date) return invalid({ date: `Set this year's date for ${day.name} first.` });
    let full = false;
    await changeDoc(docs.notices.file, readNotices, (current) => {
      const known = current.days.some((other) => other.id === day.id);
      full = !known && current.days.length >= noticeLimits.days;
      if (full) return null;
      return { ...current, days: known ? current.days.map((other) => (other.id === day.id ? day : other)) : [...current.days, day] };
    });
    if (full) return failed("There are too many special days already. Remove one first.");
    publishNotices();
    return { status: "saved", day };
  });
}

/** Removes a day the school added itself. The ones that come with the panel are only switched off. */
export async function removeSpecialDayAction(id: string): Promise<Saved> {
  return saving("a special day", async () => {
    await changeDoc(docs.notices.file, readNotices, (current) => ({ ...current, days: current.days.filter((day) => day.id !== id) }));
    publishNotices();
    return { status: "saved" };
  });
}
