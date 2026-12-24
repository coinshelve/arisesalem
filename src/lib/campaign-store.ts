/**
 * Where the admissions campaign is kept, so the school can change it in the admin panel without
 * anyone editing the website's code.
 *
 * On Vercel it is one small JSON file in a Vercel Blob store (connect a store to the project and
 * Vercel supplies the credentials by itself); preview copies of the site keep a file of their
 * own. On a developer's machine, and in the site test, it is a file under .data/. With neither,
 * nothing is stored: the Admissions page shows only what is always true, and the admin panel
 * says what is missing. See docs/admin-panel.md.
 */
import "server-only";
import { get, put } from "@vercel/blob";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { emptyCampaign, readCampaign, sampleCampaign, type Campaign } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";

/** Pages that show the campaign are rebuilt when this tag is updated (src/app/admin/actions.ts). */
export const CAMPAIGN_TAG = "campaign";

/**
 * One file for the live site and another for every preview copy, so trying the admin panel on
 * a preview never changes what the live Admissions page says.
 */
const BLOB_PATH = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? "campaign/preview.json" : "campaign/settings.json";

type Store = {
  kind: "blob" | "file";
  /** The stored value, or null when nothing has been saved yet. */
  read(): Promise<unknown | null>;
  write(campaign: Campaign): Promise<void>;
};

/* ---------------------------------------------------------------- Vercel Blob */

type Access = "private" | "public";

/**
 * A Blob store is private or public, fixed when it is created, and every call must say which.
 * A private store is the one to create. Rather than fail on a store made the other way, the
 * other mode is tried too, unless BLOB_ACCESS names one.
 */
let workingAccess: Access | null = null;

function accessOrder(): Access[] {
  const fixed = process.env.BLOB_ACCESS;
  if (fixed === "private" || fixed === "public") return [fixed];
  return workingAccess === "public" ? ["public", "private"] : ["private", "public"];
}

const blobStore: Store = {
  kind: "blob",
  async read() {
    let failure: unknown;
    let answered = false;
    for (const access of accessOrder()) {
      try {
        // useCache false: read the stored file itself, never a cached copy, so a save shows at once.
        const found = await get(BLOB_PATH, { access, useCache: false });
        answered = true;
        if (found && found.statusCode === 200) {
          workingAccess = access;
          return JSON.parse(await new Response(found.stream).text()) as unknown;
        }
      } catch (error) {
        failure ??= error;
      }
    }
    // Reached the store and found no file: nothing has been saved yet.
    if (answered) return null;
    throw failure;
  },
  async write(campaign) {
    let failure: unknown;
    for (const access of accessOrder()) {
      try {
        await put(BLOB_PATH, JSON.stringify(campaign, null, 2), {
          access,
          allowOverwrite: true,
          addRandomSuffix: false,
          contentType: "application/json",
          cacheControlMaxAge: 60,
        });
        workingAccess = access;
        return;
      } catch (error) {
        failure ??= error;
      }
    }
    throw failure;
  },
};

/* ----------------------------------------------------------------- local file */

const filePath = () => process.env.CAMPAIGN_FILE || path.join(process.cwd(), ".data", "campaign.json");

const fileStore: Store = {
  kind: "file",
  async read() {
    try {
      return JSON.parse(await readFile(filePath(), "utf8")) as unknown;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  },
  async write(campaign) {
    const target = filePath();
    await mkdir(path.dirname(target), { recursive: true });
    // Written beside the file and moved into place, so a reader never sees half a file.
    const draft = `${target}.${process.pid}.tmp`;
    await writeFile(draft, JSON.stringify(campaign, null, 2), "utf8");
    await rename(draft, target);
  },
};

/** The store in use, or null when the site has nowhere to keep the campaign. */
export function campaignStore(): Store | null {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return blobStore;
  // Vercel's own disk cannot be written to, so a file is used only away from it (or when named).
  if (process.env.CAMPAIGN_FILE || !process.env.VERCEL) return fileStore;
  return null;
}

/* ------------------------------------------------------------------- reading */

/** Which store, and which file in it: what is remembered for one is never served for another. */
function storeName() {
  const store = campaignStore();
  if (!store) return "none";
  return store.kind === "blob" ? `blob:${BLOB_PATH}` : `file:${filePath()}`;
}

/**
 * The stored campaign, remembered between page builds. It is read again when the admin panel
 * saves (the tag), and a few times a day in any case. The memory is kept under the store's own
 * name, because it outlives a build: a copy of the site pointed at another store (a preview, a
 * test run, a new Blob store) must not be handed what the last one held.
 */
const storedCampaign = unstable_cache(
  async () => {
    const store = campaignStore();
    return store ? await store.read() : null;
  },
  ["arise-campaign-v1", storeName()],
  { tags: [CAMPAIGN_TAG], revalidate: 21_600 },
);

export type LoadedCampaign = {
  campaign: Campaign;
  /** True when these are example values, shown on a preview copy of the site and labelled as such. */
  sample: boolean;
};

/** The campaign for a public page. */
export async function loadCampaign(): Promise<LoadedCampaign> {
  let stored: unknown = null;
  try {
    stored = await storedCampaign();
  } catch (error) {
    // Once the site is running, a failed read keeps the page as it last was (the page is not
    // rebuilt). While the site is being built there is no earlier page, so it is built with
    // nothing set and corrects itself at the next reading.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn(`The admissions campaign could not be read while building: ${error instanceof Error ? error.message : "unknown error"}`);
  }

  if (stored === null) {
    // A preview copy with nothing saved shows example values, and says they are examples.
    if (process.env.VERCEL_ENV === "preview") return { campaign: sampleCampaign(todayInIndia()), sample: true };
    return { campaign: emptyCampaign(), sample: false };
  }
  return { campaign: readCampaign(stored), sample: false };
}

export type FreshCampaign = {
  campaign: Campaign;
  /** Which store is in use, or null when there is none. */
  store: Store["kind"] | null;
  /** True once something has been saved. */
  saved: boolean;
  /** Set when the store could not be read. */
  problem: string;
};

/** The campaign as stored right now, for the admin panel. Never from memory. */
export async function loadCampaignFresh(): Promise<FreshCampaign> {
  const store = campaignStore();
  if (!store) return { campaign: emptyCampaign(), store: null, saved: false, problem: "" };
  try {
    const stored = await store.read();
    return { campaign: stored === null ? emptyCampaign() : readCampaign(stored), store: store.kind, saved: stored !== null, problem: "" };
  } catch (error) {
    return {
      campaign: emptyCampaign(),
      store: store.kind,
      saved: false,
      problem: error instanceof Error ? error.message : "The store did not answer.",
    };
  }
}

/** Saves the campaign. The caller then updates CAMPAIGN_TAG so the pages show it. */
export async function saveCampaign(campaign: Campaign) {
  const store = campaignStore();
  if (!store) throw new Error("There is nowhere to save: no store is connected.");
  await store.write(campaign);
}
