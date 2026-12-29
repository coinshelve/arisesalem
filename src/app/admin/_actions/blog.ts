"use server";

import { refresh } from "next/cache";
import { failed, invalid, publish, saving, type Saved } from "./saving";
import { checkPost, readPost, type Post } from "@/lib/blog";
import { BLOG_TAG, deletePost, newPostId, savePost } from "@/lib/blog-store";
import { todayInIndia } from "@/lib/enquiry";
import { record } from "@/lib/settings";

/** Saves a post, new (no id) or changed. Comes back with the post as it is now stored. */
export async function savePostAction(draft: unknown): Promise<Saved<{ post: Post }>> {
  return saving<{ post: Post }>("a post", async () => {
    const data = record(draft);
    const post = readPost({ ...data, id: data.id || newPostId() });
    if (!post) return failed("That post could not be read. Copy your words, reload the page and try again.");
    const today = todayInIndia();
    // An empty date on something being published means today.
    if (post.published && !post.date) post.date = today;
    const problems = checkPost(post, today);
    if (Object.keys(problems).length > 0) return invalid(problems);
    const stored = await savePost(post);
    if (!stored) return failed("The blog is full. Delete a post you no longer need, then save again.");
    publish({ tags: [BLOG_TAG] });
    refresh();
    return { status: "saved", post: stored };
  });
}

export async function deletePostAction(id: string): Promise<Saved> {
  return saving("a deletion", async () => {
    await deletePost(String(id));
    publish({ tags: [BLOG_TAG] });
    refresh();
    return { status: "saved" };
  });
}
