/**
 * Where everything the school changes for itself is kept: enquiries, blog posts, notices, the
 * admissions campaign, calendars, contact details and the photographs it uploads.
 *
 * On Vercel these are files in a private Vercel Blob store (connect one to the project and Vercel
 * supplies the credentials by itself). Preview copies of the site keep their own folder in it, so
 * trying the admin panel on a preview never changes the live site. On a developer's machine, and
 * in the site test, they are files under .data/ (or the folder named in SITE_DATA_DIR). With
 * neither, nothing can be stored: the public pages show what is written in src/content, and the
 * admin panel says what is missing. See docs/admin-panel.md.
 *
 * Two people can use the panel at once. A change is written only if the file is still the one it
 * was based on; if not, it is read again and the change is applied to the newer one (changeDoc).
 */
import "server-only";
import { BlobNotFoundError, BlobPreconditionFailedError, del, get, put } from "@vercel/blob";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { unstable_cache } from "next/cache";

type Text = { text: string; etag: string };
export type StoredFile = { body: ReadableStream<Uint8Array> | Uint8Array<ArrayBuffer>; type: string };

type Backend = {
  kind: "blob" | "file";
  read(name: string): Promise<Text | null>;
  /** Writes only if the file is still as it was read: its etag, or null when there was no file. */
  write(name: string, text: string, etag: string | null): Promise<void>;
  readFile(name: string): Promise<StoredFile | null>;
  writeFile(name: string, bytes: Uint8Array<ArrayBuffer>, type: string): Promise<void>;
  remove(names: string[]): Promise<void>;
};

/** The file was changed by someone else between reading and writing it. */
class Changed extends Error {}

/* ---------------------------------------------------------------- Vercel Blob */

const blobFolder = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? "preview" : "live";
const blobPath = (name: string) => `${blobFolder}/${name}`;

const blobBackend: Backend = {
  kind: "blob",
  async read(name) {
    try {
      // useCache false: the stored file itself, never a cached copy, so a save shows at once.
      const found = await get(blobPath(name), { access: "private", useCache: false });
      if (!found || found.statusCode !== 200) return null;
      return { text: await new Response(found.stream).text(), etag: found.blob.etag };
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    }
  },
  async write(name, text, etag) {
    try {
      await put(blobPath(name), text, {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        cacheControlMaxAge: 60,
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
      });
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) throw new Changed();
      // A first save finds a file already there when someone else's first save was a moment sooner.
      if (!etag && (await this.read(name))) throw new Changed();
      throw error;
    }
  },
  async readFile(name) {
    try {
      const found = await get(blobPath(name), { access: "private" });
      if (!found || found.statusCode !== 200) return null;
      return { body: found.stream, type: found.blob.contentType };
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    }
  },
  async writeFile(name, bytes, type) {
    await put(blobPath(name), Buffer.from(bytes), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: type,
    });
  },
  async remove(names) {
    if (names.length > 0) await del(names.map(blobPath));
  },
};

/* ---------------------------------------------------------------- local files */

const dataDir = () => process.env.SITE_DATA_DIR || path.join(process.cwd(), ".data");
const filePath = (name: string) => path.join(/* turbopackIgnore: true */ dataDir(), ...name.split("/"));
const missing = (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT";
const etagOf = (text: string) => createHash("sha256").update(text).digest("hex");

const types: Record<string, string> = { ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };

/** One write to a file at a time, shared by every part of the server that loads this module. */
const queues = ((globalThis as Record<symbol, unknown>)[Symbol.for("arise.store.queues")] ??= new Map()) as Map<string, Promise<unknown>>;

function inTurn<T>(name: string, work: () => Promise<T>): Promise<T> {
  const turn = (queues.get(name) ?? Promise.resolve()).then(work, work);
  queues.set(name, turn);
  void turn.catch(() => undefined).then(() => queues.get(name) === turn && queues.delete(name));
  return turn;
}

/** Written beside the file and moved into place, so a reader never sees half a file. */
async function place(name: string, content: string | Uint8Array) {
  const target = filePath(name);
  await mkdir(path.dirname(target), { recursive: true });
  const draft = `${target}.${process.pid}.tmp`;
  await writeFile(draft, content);
  await rename(draft, target);
}

const fileBackend: Backend = {
  kind: "file",
  async read(name) {
    try {
      const text = await readFile(filePath(name), "utf8");
      return { text, etag: etagOf(text) };
    } catch (error) {
      if (missing(error)) return null;
      throw error;
    }
  },
  write(name, text, etag) {
    return inTurn(name, async () => {
      const now = await this.read(name);
      if ((now?.etag ?? null) !== etag) throw new Changed();
      await place(name, text);
    });
  },
  async readFile(name) {
    try {
      return { body: new Uint8Array(await readFile(filePath(name))), type: types[path.extname(name)] ?? "application/octet-stream" };
    } catch (error) {
      if (missing(error)) return null;
      throw error;
    }
  },
  writeFile: (name, bytes) => inTurn(name, () => place(name, bytes)),
  async remove(names) {
    await Promise.all(names.map((name) => rm(filePath(name), { force: true })));
  },
};

/* ------------------------------------------------------------------ choosing */

function backend(): Backend | null {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return blobBackend;
  // Vercel's own disk cannot be written to, so files are used only away from it.
  return process.env.VERCEL ? null : fileBackend;
}

/** Which store is in use, or null when the site has nowhere to keep anything. */
export const storeKind = () => backend()?.kind ?? null;

/** Which store, and which part of it: what is remembered for one is never served for another. */
function storeName() {
  const kind = storeKind();
  return kind === "blob" ? `blob:${process.env.BLOB_STORE_ID ?? ""}:${blobFolder}` : kind === "file" ? `file:${dataDir()}` : "none";
}

function needed() {
  const store = backend();
  if (!store) throw new Error("There is nowhere to save: no store is connected to the website.");
  return store;
}

/* ----------------------------------------------------------------- documents */

/** A stored document as it is right now, or null when it has never been saved. Never from memory. */
export async function readDoc(name: string): Promise<unknown | null> {
  const found = await backend()?.read(name);
  return found ? (JSON.parse(found.text) as unknown) : null;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Reads a document, changes it and writes it back, safely alongside anyone else doing the same.
 * `change` may run more than once, so it must only work out the new value. Returning null leaves
 * the document as it is.
 */
export async function changeDoc<T>(name: string, read: (raw: unknown | null) => T, change: (current: T) => T | null): Promise<T> {
  const store = needed();
  for (let attempt = 1; ; attempt += 1) {
    const found = await store.read(name);
    const current = read(found ? (JSON.parse(found.text) as unknown) : null);
    const next = change(current);
    if (next === null) return current;
    try {
      await store.write(name, JSON.stringify(next), found?.etag ?? null);
      return next;
    } catch (error) {
      if (!(error instanceof Changed) || attempt >= 9) throw error;
      // Someone else saved first: wait a moment, longer each time, and work from what they saved.
      await pause(40 * attempt + Math.random() * 120);
    }
  }
}

/**
 * A part of a document for the public pages, remembered between page builds under the store's own
 * name. `pick` chooses the part, by a word when there are many of them (a post by its address), so
 * a document that grows for years is never remembered whole. It is read again when the admin panel
 * saves (the tag), and once a day in any case.
 */
export function rememberedPart<T>(name: string, tag: string, part: string, pick: (raw: unknown | null, wanted: string) => T) {
  const load = unstable_cache(async (wanted: string) => pick(await readDoc(name), wanted), ["arise-doc-v2", storeName(), name, part], {
    tags: [tag],
    revalidate: 86_400,
  });
  return async (wanted = ""): Promise<T> => {
    try {
      return await load(wanted);
    } catch (error) {
      // Once the site is running, a failed read keeps the page as it last was (the page is not
      // rebuilt). While the site is being built there is no earlier page, so it is built from
      // src/content alone and corrects itself at the next reading.
      if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
      console.warn(`${name} could not be read while building: ${error instanceof Error ? error.name : "unknown error"}`);
      return pick(null, wanted);
    }
  };
}

/** A whole document, for one that stays small. */
export const rememberedDoc = (name: string, tag: string) => {
  const load = rememberedPart(name, tag, "whole", (raw) => raw);
  return () => load();
};

/* --------------------------------------------------------------- photographs */

export const readStoredFile = async (name: string) => (await backend()?.readFile(name)) ?? null;
export const writeStoredFile = (name: string, bytes: Uint8Array<ArrayBuffer>, type: string) => needed().writeFile(name, bytes, type);
export const removeStoredFiles = (names: string[]) => needed().remove(names);
