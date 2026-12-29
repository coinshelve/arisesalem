/**
 * The school blog: what a post is made of, and the rules for saving and showing one. Plain rules,
 * used by the public pages, the editor in the admin panel and the tests. The posts themselves are
 * kept by src/lib/blog-store.ts.
 *
 * A post is a short stack of blocks: words, a heading, a list, a photograph. Words can be made
 * *bold* the way WhatsApp does it, and an address typed into them becomes a link.
 */
import { isDay } from "@/lib/campaign";
import { line, list, readUpload, record, uploadFiles, type Problems, type Upload } from "@/lib/settings";

/** A photograph in a post: one uploaded in the panel, or one of the school's already on the site. */
export type PostPhoto = { from: "upload"; upload: Upload; alt: string } | { from: "library"; id: string };

export type Block =
  | { kind: "text"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "photo"; photo: PostPhoto; caption: string };

export type Post = {
  id: string;
  /** The end of its address: /blog/<slug>. Set when it is first published, and then left alone. */
  slug: string;
  title: string;
  /** One or two sentences for the blog page and for Google. Empty: taken from the first words. */
  summary: string;
  cover: PostPhoto | null;
  blocks: Block[];
  /** The day it carries, and the day it appears when that is still to come (YYYY-MM-DD). */
  date: string;
  published: boolean;
  /** When it was last saved, as an ISO time. */
  savedAt: string;
};

/** What the blog page needs of a post. */
export type PostCard = Pick<Post, "id" | "slug" | "title" | "summary" | "cover" | "date" | "published" | "savedAt"> & {
  /** Reading time in whole minutes, at least one */
  minutes: number;
};

export const postLimits = {
  title: 110,
  summary: 200,
  text: 3000,
  heading: 120,
  item: 300,
  items: 20,
  caption: 160,
  alt: 160,
  blocks: 60,
  posts: 400,
  slug: 80,
} as const;

/* ------------------------------------------------------------------ reading */

const idPattern = /^[a-z0-9-]{3,60}$/;

/** Text that may run over several lines: tidied, with no em dash (the site uses none). */
function words(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u2028\u2029]+/g, " ")
    .replace(/[ \t]*[\u2014\u2015][ \t]*/g, ", ")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim()
    .slice(0, max)
    .trim();
}

export function readPostPhoto(raw: unknown): PostPhoto | null {
  const data = record(raw);
  if (data.from === "library") return typeof data.id === "string" && idPattern.test(data.id) ? { from: "library", id: data.id } : null;
  const upload = readUpload(data.upload);
  return upload ? { from: "upload", upload, alt: line(data.alt, postLimits.alt) } : null;
}

function readBlock(raw: unknown): Block | null {
  const data = record(raw);
  if (data.kind === "heading") {
    const text = line(data.text, postLimits.heading);
    return text ? { kind: "heading", text } : null;
  }
  if (data.kind === "list") {
    const items = list(data.items)
      .map((item) => line(item, postLimits.item))
      .filter(Boolean)
      .slice(0, postLimits.items);
    return items.length > 0 ? { kind: "list", items } : null;
  }
  if (data.kind === "photo") {
    const photo = readPostPhoto(data.photo);
    return photo ? { kind: "photo", photo, caption: line(data.caption, postLimits.caption) } : null;
  }
  const text = words(data.text, postLimits.text);
  return text ? { kind: "text", text } : null;
}

export function readPost(raw: unknown): Post | null {
  const data = record(raw);
  if (typeof data.id !== "string" || !idPattern.test(data.id)) return null;
  return {
    id: data.id,
    slug: slugOf(typeof data.slug === "string" ? data.slug : ""),
    title: line(data.title, postLimits.title),
    summary: line(data.summary, postLimits.summary),
    cover: readPostPhoto(data.cover),
    blocks: list(data.blocks)
      .flatMap((block) => readBlock(block) ?? [])
      .slice(0, postLimits.blocks),
    date: isDay(data.date) ? data.date : "",
    published: data.published === true,
    savedAt: typeof data.savedAt === "string" && !Number.isNaN(Date.parse(data.savedAt)) ? data.savedAt : "",
  };
}

/** Newest first; posts of the same day, the last saved first. */
export const newestFirst = (a: Pick<Post, "date" | "savedAt">, b: Pick<Post, "date" | "savedAt">) =>
  b.date.localeCompare(a.date) || b.savedAt.localeCompare(a.savedAt);

export const readPosts = (raw: unknown): Post[] =>
  list(record(raw).posts)
    .flatMap((post) => readPost(post) ?? [])
    .sort(newestFirst);

/* ----------------------------------------------------------------- deriving */

/** "Annual Day 2027: what to bring" gives "annual-day-2027-what-to-bring". Empty for a title with no Latin letters. */
export const slugOf = (title: string) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'\u2019]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, postLimits.slug)
    .replace(/-$/, "");

/** An address no other post has. */
export function freeSlug(title: string, date: string, taken: readonly string[]) {
  const base = slugOf(title) || `post-${date}`;
  if (!taken.includes(base)) return base;
  for (let number = 2; ; number += 1) if (!taken.includes(`${base}-${number}`)) return `${base}-${number}`;
}

/** The words of a block as they are read: no stars, no marks. */
const plain = (text: string) => text.replace(/(^|[\s(])\*(\S(?:[^*\n]*\S)?)\*(?=$|[\s).,;:!?])/g, "$1$2").replace(/\s+/g, " ");

/** The first words of a post, cut at a whole word. */
export function openingWords(blocks: Block[], max = 180) {
  const first = blocks.find((block) => block.kind === "text");
  const text = first?.kind === "text" ? plain(first.text) : "";
  if (text.length <= max) return text;
  const sentence = text.slice(0, max).match(/^.*[.!?](?=\s|$)/);
  if (sentence && sentence[0].length > max / 2) return sentence[0];
  return `${text.slice(0, max).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}\u2026`;
}

export const summaryOf = (post: Pick<Post, "summary" | "blocks">) => post.summary || openingWords(post.blocks);

export function minutesToRead(blocks: Block[]) {
  const count = blocks
    .flatMap((block) => (block.kind === "list" ? block.items : block.kind === "photo" ? [block.caption] : [block.text]))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(count / 200));
}

export const cardOf = (post: Post): PostCard => ({
  id: post.id,
  slug: post.slug,
  title: post.title,
  summary: summaryOf(post),
  cover: post.cover,
  date: post.date,
  published: post.published,
  savedAt: post.savedAt,
  minutes: minutesToRead(post.blocks),
});

export const tones = ["blue", "burgundy", "green", "yellow"] as const;
export type Tone = (typeof tones)[number];
/** The colour a post stands in, always the same for the same post. */
export const toneOf = (id: string): Tone => tones[[...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7) % tones.length];

/** On the public blog on a day: published, with a day that has come. */
export const isLive = (post: Pick<Post, "published" | "date" | "slug">, today: string) => post.published && Boolean(post.slug) && post.date <= today;

/** Every photograph file a post uses. */
export const uploadsIn = (post: Post): string[] =>
  [post.cover, ...post.blocks.map((block) => (block.kind === "photo" ? block.photo : null))].flatMap((photo) =>
    photo?.from === "upload" ? uploadFiles(photo.upload) : [],
  );

/* -------------------------------------------------------------- inline marks */

export type Piece = { text: string; bold?: boolean; href?: string };

const address = /https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]*]/gi;

/** Splits a line of a post into plain words, *bold* words and links. */
export function pieces(text: string): Piece[] {
  const found: Piece[] = [];
  const addLinks = (part: string, bold: boolean) => {
    let from = 0;
    for (const match of part.matchAll(address)) {
      if (match.index > from) found.push({ text: part.slice(from, match.index), ...(bold && { bold }) });
      // An address reads better without its https://.
      found.push({ text: match[0].replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""), href: match[0], ...(bold && { bold }) });
      from = match.index + match[0].length;
    }
    if (from < part.length) found.push({ text: part.slice(from), ...(bold && { bold }) });
  };
  let from = 0;
  for (const match of text.matchAll(/(^|[\s(])\*(\S(?:[^*\n]*\S)?)\*(?=$|[\s).,;:!?])/g)) {
    const start = match.index + match[1].length;
    addLinks(text.slice(from, start), false);
    addLinks(match[2], true);
    from = match.index + match[0].length;
  }
  addLinks(text.slice(from), false);
  return found;
}

/* --------------------------------------------------------------- pasted text */

const bullet = /^\s*(?:[-*\u2022\u25cf\u25aa\u2013]|\d{1,2}[.)])\s+/;

/**
 * Turns pasted words into blocks: a blank line starts a new paragraph, lines that begin with a
 * dash, a dot or a number become a list, and a short line of its own that ends without a full
 * stop, with more to follow, becomes a heading.
 */
export function blocksFromText(pasted: string): Block[] {
  const lines = pasted.replace(/\r\n?/g, "\n").split("\n");
  const groups: string[][] = [[]];
  for (const raw of lines) {
    const text = raw.trim();
    const group = groups[groups.length - 1];
    if (!text) {
      if (group.length > 0) groups.push([]);
    } else if (group.length > 0 && bullet.test(text) !== bullet.test(group[group.length - 1])) {
      groups.push([text]);
    } else group.push(text);
  }
  const filled = groups.filter((group) => group.length > 0);
  return filled.flatMap((group, index): Block[] => {
    if (group.every((text) => bullet.test(text))) return [{ kind: "list", items: group.map((text) => text.replace(bullet, "")) }];
    const only = group.length === 1 ? group[0] : "";
    if (only && only.length <= 70 && !/[.!?,;:\u2026]$/.test(only) && index < filled.length - 1 && filled.length > 2) {
      return [{ kind: "heading", text: only }];
    }
    return [{ kind: "text", text: group.join("\n") }];
  });
}

/* ------------------------------------------------------- what the panel refuses */

/** What stops a post being saved, by field: title, date, cover, block-0 and so on. A draft needs only a title. */
export function checkPost(post: Post, today: string): Problems {
  const problems: Problems = {};
  if (!post.title) problems.title = "Give the post a title.";
  if (!post.published) return problems;
  if (!post.date) problems.date = "Choose the day the post carries.";
  else if (post.date > `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`) problems.date = "That is more than a year away. Check the year.";
  if (!post.blocks.some((block) => block.kind === "text" || block.kind === "list")) problems.blocks = "Write a few words before publishing.";
  if (post.cover?.from === "upload" && !post.cover.alt) problems.cover = "Say what the photo at the top shows, for readers who cannot see it.";
  post.blocks.forEach((block, index) => {
    if (block.kind === "photo" && block.photo.from === "upload" && !block.photo.alt) {
      problems[`block-${index}`] = "Say what this photo shows, for readers who cannot see it.";
    }
  });
  return problems;
}
