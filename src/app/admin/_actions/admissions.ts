"use server";

import { invalid, publish, saving, type Saved } from "./saving";
import { checkCampaign, classNames, readCampaign, seatField, type Campaign } from "@/lib/campaign";
import { CAMPAIGN_FILE, CAMPAIGN_TAG } from "@/lib/campaign-store";
import { todayInIndia } from "@/lib/enquiry";
import { line, readSettings, record, settingsLimits, type Problems } from "@/lib/settings";
import { docs } from "@/lib/site";
import { changeDoc } from "@/lib/store";

const seatsOf = (campaign: Campaign) => JSON.stringify(classNames.map((name) => campaign.seats[name]));

/**
 * Saves the admissions campaign as typed: numbers still as text, and `seatsChecked` when the
 * panel says the seats were counted again today.
 */
export async function saveCampaignAction(draft: unknown): Promise<Saved<{ campaign: Campaign }>> {
  return saving<{ campaign: Campaign }>("the admissions page", async () => {
    const today = todayInIndia();
    const input = record(draft);
    const problems: Problems = {};

    // A seat count has to be a whole number: said here, because cleaning it would only drop it silently.
    const seatsIn = record(input.seats);
    const seats: Record<string, { state: unknown; left: number | null }> = {};
    for (const name of classNames) {
      const entry = record(seatsIn[name]);
      const typed = typeof entry.left === "string" ? entry.left.trim() : "";
      if (typed && !/^\d{1,3}$/.test(typed)) problems[seatField(name)] = `${name}: give the seats left as a whole number from 0 to 999, or leave the box empty.`;
      seats[name] = { state: entry.state, left: typed && /^\d{1,3}$/.test(typed) ? Number(typed) : null };
    }
    const next = readCampaign({ ...input, seats });
    Object.assign(problems, { ...checkCampaign(next, today), ...problems });
    if (Object.keys(problems).length > 0) return invalid(problems);

    const saved = await changeDoc(CAMPAIGN_FILE, readCampaign, (before) => {
      // The seats carry the day they were last counted. It moves to today when the numbers change
      // or when the panel says they were checked today, and otherwise stays as it was.
      const anySeats = classNames.some((name) => next.seats[name].state);
      const counted = input.seatsChecked === true || seatsOf(next) !== seatsOf(before) || !before.seatsOn;
      return { ...next, seatsOn: anySeats ? (counted ? today : before.seatsOn) : "", savedAt: new Date().toISOString() };
    });
    publish({ tags: [CAMPAIGN_TAG], paths: [["/admissions"], ["/"]] });
    return { status: "saved", campaign: saved };
  });
}

/** The school year being admitted to (null: follow the date), and the two figures under the banner. */
export async function saveAdmissionYearAction(draft: unknown): Promise<Saved> {
  return saving("the admission year", async () => {
    const data = record(draft);
    const problems: Problems = {};
    const figures = [0, 1].map((index) => {
      const entry = record((Array.isArray(data.figures) ? data.figures : [])[index]);
      const figure = line(entry.figure, settingsLimits.figure);
      const label = line(entry.label, settingsLimits.figureLabel);
      if (!figure || !label) problems[`figure-${index}`] = "Give both the figure and its words.";
      return { figure, label };
    });
    if (Object.keys(problems).length > 0) return invalid(problems);
    await changeDoc(docs.settings.file, readSettings, (current) => readSettings({ ...current, figures, admissionStart: data.admissionStart }));
    // The year stands in the banner, the menus and the messages on every page.
    publish({ tags: [docs.settings.tag], paths: [["/", "layout"]] });
    return { status: "saved" };
  });
}
