import { redirect } from "next/navigation";
import { isStart } from "../../../_parts/starts";
import { requireAdmin } from "@/lib/admin-auth";
import { postLimits } from "@/lib/blog";
import { newPostId } from "@/lib/blog-store";

/** A new post gets its own address straight away, so what is typed can be found again on this device. */
export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ title?: string | string[]; start?: string | string[] }> }) {
  await requireAdmin("/admin/blog/new");
  const { title, start } = await searchParams;
  const query = new URLSearchParams();
  if (typeof title === "string") query.set("title", title.slice(0, postLimits.title));
  if (isStart(start)) query.set("start", start);
  redirect(`/admin/blog/${newPostId()}${query.size ? `?${query}` : ""}`);
}
