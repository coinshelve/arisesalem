/**
 * Resolves a photograph id into the files built by scripts/build-images.mjs.
 * Server only: client components receive the resolved object as a prop.
 */
import catalogue from "@/content/photos.json";
import manifest from "@/content/media-manifest.json";

export type Picture = {
  id: string;
  alt: string;
  focus: string;
  width: number;
  height: number;
  color: string;
  avif: string;
  webp: string;
  src: string;
  /** Largest rendition, used by the gallery viewer. */
  full: string;
};

type Entry = { width: number; height: number; widths: number[]; hash: string; color: string };

const entries = manifest.photos as Record<string, Entry>;
const details = new Map(catalogue.photos.map((p) => [p.id, p]));

export function picture(id: string): Picture {
  const detail = details.get(id);
  const entry = entries[id];
  if (!detail || !entry) throw new Error(`Unknown photograph "${id}". Run: npm run images`);

  const file = (width: number, ext: "avif" | "webp") => `/media/${id}-${width}.${entry.hash}.${ext}`;
  const set = (ext: "avif" | "webp") => entry.widths.map((w) => `${file(w, ext)} ${w}w`).join(", ");
  const middle = entry.widths.find((w) => w >= 800) ?? entry.widths[entry.widths.length - 1];

  return {
    id,
    alt: detail.alt,
    focus: detail.focus,
    width: entry.width,
    height: entry.height,
    color: entry.color,
    avif: set("avif"),
    webp: set("webp"),
    src: file(middle, "webp"),
    full: file(entry.widths[entry.widths.length - 1], "webp"),
  };
}

/** The same, or null when there is no such photograph: for ids that come out of the store and may have gone since. */
export const findPicture = (id: string) => (details.has(id) && entries[id] ? picture(id) : null);

/** A photograph of the school's own, as the admin panel offers it for a post. */
export type LibraryPhoto = { id: string; alt: string; src: string; color: string; focus: string };

export const libraryPhotos = (): LibraryPhoto[] =>
  catalogue.photos.flatMap(({ id }) => {
    const found = findPicture(id);
    return found ? [{ id, alt: found.alt, src: found.src, color: found.color, focus: found.focus }] : [];
  });

export type SocialKey = keyof typeof manifest.social;

export const socialImage = (key: SocialKey) => manifest.social[key];
