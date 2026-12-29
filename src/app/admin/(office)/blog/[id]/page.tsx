import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostEditor } from "../../../_parts/PostEditor";
import { isStart } from "../../../_parts/starts";
import { requireAdmin } from "@/lib/admin-auth";
import { postLimits } from "@/lib/blog";
import { loadPosts } from "@/lib/blog-store";
import { todayInIndia } from "@/lib/enquiry";
import { libraryPhotos } from "@/lib/media";
import { liveUrl } from "@/lib/seo";
import { line } from "@/lib/settings";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const known = /^[a-z0-9-]{3,60}$/;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  await requireAdmin(known.test(id) ? `/admin/blog/${id}` : "/admin/blog");
  const post = (await loadPosts()).find((entry) => entry.id === id);
  return { title: post?.title || "Write a post" };
}

/** One post, to write or change. An address no post has yet is a new one. */
export default async function WritePage({ params, searchParams }: Props) {
  const { id } = await params;
  await requireAdmin(known.test(id) ? `/admin/blog/${id}` : "/admin/blog");
  if (!known.test(id)) notFound();
  const post = (await loadPosts()).find((entry) => entry.id === id) ?? null;
  const asked = await searchParams;

  return (
    <>
      <h1 className="sr-only">{post ? `Change "${post.title}"` : "Write a post"}</h1>
      <Link href="/admin/blog" className="back-link">
        All posts
      </Link>
      <PostEditor
        id={id}
        post={post}
        today={todayInIndia()}
        title={line(asked.title, postLimits.title)}
        start={isStart(asked.start) ? asked.start : null}
        library={libraryPhotos()}
        site={liveUrl}
      />
    </>
  );
}
