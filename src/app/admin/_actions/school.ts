"use server";

import { invalid, publish, saving, type Saved } from "./saving";
import { checkContact, checkResults, line, list, readContact, readPeople, readResults, readSettings, record, settingsLimits, uploadFiles, type Problems, type Settings } from "@/lib/settings";
import { docs } from "@/lib/site";
import { changeDoc, removeStoredFiles } from "@/lib/store";

const photosOf = (settings: Settings) => settings.people.flatMap((person) => (person.photo ? uploadFiles(person.photo) : []));

/** Changes one part of the school's details and rebuilds every page, since the frame around each one shows them. */
async function change(patch: (current: Settings) => Partial<Settings>) {
  let before: string[] = [];
  const saved = await changeDoc(docs.settings.file, readSettings, (current) => {
    before = photosOf(current);
    return { ...current, ...patch(current) };
  });
  publish({ tags: [docs.settings.tag], paths: [["/", "layout"]] });
  const unused = before.filter((file) => !photosOf(saved).includes(file));
  if (unused.length > 0) await removeStoredFiles(unused.map((file) => `photos/${file}`)).catch(() => undefined);
}

export async function saveContactAction(draft: unknown): Promise<Saved> {
  return saving("the contact details", async () => {
    const problems = checkContact(draft);
    if (Object.keys(problems).length > 0) return invalid(problems);
    await change(() => ({ contact: readContact(draft) }));
    return { status: "saved" };
  });
}

export async function savePeopleAction(draft: unknown): Promise<Saved> {
  return saving("the people", async () => {
    const problems: Problems = {};
    list(draft).forEach((value, index) => {
      const person = record(value);
      if (!line(person.name, settingsLimits.name)) problems[`person-${index}`] = "Give this person a name, or remove them.";
      else if (!line(person.role, settingsLimits.role)) problems[`person-${index}`] = "Say what this person's role is.";
    });
    const people = readPeople(draft);
    if (people.length === 0) problems["person-0"] = "Keep at least one person.";
    if (Object.keys(problems).length > 0) return invalid(problems);
    await change(() => ({ people }));
    return { status: "saved" };
  });
}

export async function saveResultsAction(draft: unknown): Promise<Saved> {
  return saving("the board results", async () => {
    const problems = checkResults(draft);
    const results = readResults(draft);
    if (results.length === 0) problems["result-0"] = "Keep at least one year.";
    if (Object.keys(problems).length > 0) return invalid(problems);
    await change(() => ({ results }));
    return { status: "saved" };
  });
}
