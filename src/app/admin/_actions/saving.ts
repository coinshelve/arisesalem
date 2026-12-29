/** What every save in the admin panel comes back with, and the checks each one starts from. */
import "server-only";
import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";
import { isSignedIn } from "@/lib/admin-auth";
import type { Problems } from "@/lib/settings";
import { storeKind } from "@/lib/store";

export type Saved<Extra extends object = object> =
  | ({ status: "saved" } & Extra)
  /** Nothing was changed: these boxes need putting right */
  | { status: "invalid"; problems: Problems }
  | { status: "signed-out" }
  | { status: "failed"; message: string };

/** Long enough for a page that was already being rebuilt at the moment of a save to finish. */
const SETTLE_MS = 5000;

/**
 * Puts what has just been saved on the public pages: those kept under these tags, and those at
 * these paths ("layout" after "/" means every page).
 *
 * Next counts a page as new from the moment it stores it, not from when it read the words in it.
 * So a page that was being rebuilt while a save went through could be kept, with the old words,
 * until its next rebuild a day later: a closure that parents never see. Marking the same pages a
 * second time, a few seconds on, has any such page built again.
 */
export function publish({ tags, paths = [] }: { tags: string[]; paths?: Array<[path: string, type?: "layout"]> }) {
  for (const tag of tags) updateTag(tag);
  for (const [path, type] of paths) revalidatePath(path, type);
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    for (const [path, type] of paths) revalidatePath(path, type);
  });
}

export const failed = (message: string) => ({ status: "failed" as const, message });
export const invalid = (problems: Problems) => ({ status: "invalid" as const, problems });

/**
 * Runs a save for someone who is signed in, when there is somewhere to save. Anyone can send a
 * request to an action, with or without the page, so this is checked every time. A failure is
 * said in plain words; the log gets the kind of failure and nothing that was typed.
 */
export async function saving<Extra extends object = object>(what: string, work: () => Promise<Saved<Extra>>): Promise<Saved<Extra>> {
  if (!(await isSignedIn())) return { status: "signed-out" };
  if (!storeKind()) return failed("There is nowhere to save yet: no store is connected to the website.");
  try {
    return await work();
  } catch (error) {
    console.error(`Admin panel: ${what} not saved (${error instanceof Error ? error.name : "unknown error"})`);
    return failed("It could not be saved, and nothing on the website has changed. Try again in a minute.");
  }
}
