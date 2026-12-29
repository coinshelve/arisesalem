/**
 * The blog as stored: one document, written by the admin panel (src/lib/blog.ts has its rules).
 * Until the school saves its first post, the starter posts in src/content/posts.ts are the blog;
 * from then on they are ordinary posts, to be changed or deleted like any other.
 */
import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { starterPosts } from "@/content/posts";
import { cardOf, freeSlug, isLive, newestFirst, postLimits, readPosts, uploadsIn, type Post, type PostCard } from "@/lib/blog";
import { todayInIndia } from "@/lib/enquiry";
import { changeDoc, readDoc, rememberedPart, removeStoredFiles } from "@/lib/store";

const FILE = "blog.json";
/** The public pages that show posts are rebuilt when this tag is updated. */
export const BLOG_TAG = "blog";

type Blog = { posts: Post[] };
const read = (raw: unknown | null): Blog => ({ posts: raw === null ? [...starterPosts].sort(newestFirst) : readPosts(raw) });

/* ---- For the public pages ---- */

const cards = rememberedPart(FILE, BLOG_TAG, "cards", (raw): PostCard[] =>
  read(raw)
    .posts.filter((post) => post.published)
    .map(cardOf),
);
const bySlug = rememberedPart(FILE, BLOG_TAG, "post", (raw, slug): Post | null => read(raw).posts.find((post) => post.published && post.slug === slug) ?? null);

/** Every post a reader can open today, newest first. */
export const loadCards = cache(async () => {
  const today = todayInIndia();
  return (await cards()).filter((post) => isLive(post, today));
});

/** One post by its address, or null when there is none a reader may see. */
export const loadPost = cache(async (slug: string) => {
  const post = await bySlug(slug);
  return post && isLive(post, todayInIndia()) ? post : null;
});

/* ---- For the admin panel ---- */

/** Every post as stored right now, drafts and all. */
export const loadPosts = cache(async () => read(await readDoc(FILE)).posts);

export const newPostId = () => `post-${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;

/** Photographs no post uses any more are taken out of the store. A failure leaves a file behind and nothing worse. */
async function clearUnused(before: string[], posts: Post[]) {
  const used = new Set(posts.flatMap(uploadsIn));
  const unused = before.filter((file) => !used.has(file));
  if (unused.length > 0) await removeStoredFiles(unused.map((file) => `photos/${file}`)).catch(() => undefined);
}

/** Saves a post, new or changed, and returns it as stored. Null when there is no room for another. */
export async function savePost(post: Post): Promise<Post | null> {
  let stored: Post | null = null;
  let before: string[] = [];
  const { posts } = await changeDoc(FILE, read, (blog) => {
    const earlier = blog.posts.find((other) => other.id === post.id);
    const others = blog.posts.filter((other) => other !== earlier);
    stored = null;
    if (!earlier && others.length >= postLimits.posts) return null;
    before = earlier ? uploadsIn(earlier) : [];
    // An address is given at the first publishing and kept, so a link already shared goes on working.
    const slug = earlier?.slug || (post.published ? freeSlug(post.title, post.date, others.map((other) => other.slug)) : "");
    stored = { ...post, slug, savedAt: new Date().toISOString() };
    return { posts: [stored, ...others].sort(newestFirst) };
  });
  if (stored) await clearUnused(before, posts);
  return stored;
}

/** Deletes a post for good, photographs included. False when it was already gone. */
export async function deletePost(id: string) {
  let gone: Post | undefined;
  const { posts } = await changeDoc(FILE, read, (blog) => {
    gone = blog.posts.find((post) => post.id === id);
    return gone ? { posts: blog.posts.filter((post) => post !== gone) } : null;
  });
  if (gone) await clearUnused(uploadsIn(gone), posts);
  return Boolean(gone);
}
