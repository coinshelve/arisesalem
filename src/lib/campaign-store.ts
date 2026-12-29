/**
 * The admissions campaign as stored: one document the school sets in the admin panel
 * (src/lib/campaign.ts has its rules, src/lib/store.ts keeps it).
 */
import "server-only";
import { emptyCampaign, readCampaign, sampleCampaign, type Campaign } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";
import { readDoc, rememberedDoc } from "@/lib/store";

/** Pages that show the campaign are rebuilt when this tag is updated. */
export const CAMPAIGN_TAG = "campaign";
export const CAMPAIGN_FILE = "campaign.json";

const storedCampaign = rememberedDoc(CAMPAIGN_FILE, CAMPAIGN_TAG);

export type LoadedCampaign = {
  campaign: Campaign;
  /** True when these are example values, shown on a preview copy of the site and labelled as such. */
  sample: boolean;
};

/** The campaign for a public page. */
export async function loadCampaign(): Promise<LoadedCampaign> {
  const stored = await storedCampaign();
  if (stored !== null) return { campaign: readCampaign(stored), sample: false };
  // A preview copy with nothing saved shows example values, and says they are examples.
  if (process.env.VERCEL_ENV === "preview") return { campaign: sampleCampaign(todayInIndia()), sample: true };
  return { campaign: emptyCampaign(), sample: false };
}

/** The campaign as stored right now, for the admin panel. Never from memory. */
export async function loadCampaignFresh() {
  const stored = await readDoc(CAMPAIGN_FILE);
  return { campaign: stored === null ? emptyCampaign() : readCampaign(stored), saved: stored !== null };
}
