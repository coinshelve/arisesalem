"use server";

/**
 * What the admin panel can do: sign in, sign out and save the admissions campaign.
 *
 * Anyone can send a request to these, with or without the page, so each one checks the sign-in
 * cookie itself and cleans what it is sent before using it.
 */
import { revalidatePath, updateTag } from "next/cache";
import { isSignedIn, signIn, signOut } from "@/lib/admin-auth";
import { checkCampaign, classNames, readCampaign, seatField, type Campaign, type CampaignErrors } from "@/lib/campaign";
import { CAMPAIGN_TAG, campaignStore, loadCampaignFresh, saveCampaign } from "@/lib/campaign-store";
import { todayInIndia } from "@/lib/enquiry";

export type SignInState = { error: string };

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const attempt = formData.get("password");
  const result = await signIn(typeof attempt === "string" ? attempt : "");
  // Setting the cookie redraws the page, which then shows the panel.
  if (result === "ok") return { error: "" };
  if (result === "locked") return { error: "Too many wrong passwords. Wait ten minutes, then try again." };
  if (result === "unavailable") return { error: "The admin panel has no password set, so nobody can sign in yet." };
  return { error: "That is not the password." };
}

export async function signOutAction() {
  await signOut();
}

/** What the panel sends: the campaign as typed, numbers still as text, and whether the seats were checked today. */
export type CampaignDraft = {
  open: boolean;
  notice: string;
  lastDate: string;
  lastDateLabel: string;
  seats: Record<string, { state: string; left: string }>;
  seatsChecked: boolean;
  offer: { title: string; detail: string; until: string };
  openDay: { title: string; date: string; time: string; detail: string };
};

export type SaveResult =
  | { status: "saved"; savedAt: string }
  | { status: "invalid"; errors: CampaignErrors }
  | { status: "signed-out" }
  | { status: "failed"; message: string };

const record = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

const seatsOf = (campaign: Campaign) => JSON.stringify(classNames.map((name) => campaign.seats[name]));

export async function saveCampaignAction(draft: CampaignDraft): Promise<SaveResult> {
  if (!(await isSignedIn())) return { status: "signed-out" };
  if (!campaignStore()) return { status: "failed", message: "There is nowhere to save yet: no store is connected to the website." };

  const today = todayInIndia();
  const input = record(draft);
  const errors: CampaignErrors = {};

  // A seat count has to be a whole number: said here, because cleaning it would only drop it silently.
  const seatsIn = record(input.seats);
  const seats: Record<string, { state: unknown; left: number | null }> = {};
  for (const name of classNames) {
    const entry = record(seatsIn[name]);
    const typed = typeof entry.left === "string" ? entry.left.trim() : "";
    if (typed && !/^\d{1,3}$/.test(typed)) errors[seatField(name)] = `${name}: give the seats left as a whole number from 0 to 999, or leave the box empty.`;
    seats[name] = { state: entry.state, left: typed && /^\d{1,3}$/.test(typed) ? Number(typed) : null };
  }

  const next = readCampaign({ ...input, seats });
  Object.assign(errors, { ...checkCampaign(next, today), ...errors });
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  // The seats carry the day they were last counted. It moves to today when the numbers change
  // or when the panel says they were checked today, and otherwise stays as it was.
  const before = await loadCampaignFresh();
  if (before.problem) return { status: "failed", message: "The saved campaign could not be read, so nothing was changed. Try again in a minute." };
  const anySeats = classNames.some((name) => next.seats[name].state);
  const counted = input.seatsChecked === true || seatsOf(next) !== seatsOf(before.campaign) || !before.campaign.seatsOn;
  next.seatsOn = anySeats ? (counted ? today : before.campaign.seatsOn) : "";
  next.savedAt = new Date().toISOString();

  try {
    await saveCampaign(next);
  } catch {
    return { status: "failed", message: "The campaign could not be saved. Nothing on the website has changed. Try again in a minute." };
  }

  // Read-your-own-writes: the next page that shows the campaign waits for the saved one.
  updateTag(CAMPAIGN_TAG);
  revalidatePath("/admissions");
  revalidatePath("/");
  revalidatePath("/admin");
  return { status: "saved", savedAt: next.savedAt };
}
