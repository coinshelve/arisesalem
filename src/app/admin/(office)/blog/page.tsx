import type { Metadata } from "next";
import Link from "next/link";
import { Unfinished } from "../../_parts/Unfinished";
import { Leaf, PageHead } from "../../_parts/bits";
import { requireAdmin } from "@/lib/admin-auth";
import { postIdeas } from "@/lib/attention";
import { isLive, type Post } from "@/lib/blog";
import { loadPosts } from "@/lib/blog-store";
import { shortDay } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";
import { external, newTab } from "@/lib/links";
import { postMessage, shareLink } from "@/lib/replies";
import { liveUrl } from "@/lib/seo";
import { calendarOn, freshNotices } from "@/lib/site";

export const metadata: Metadata = { title: "Blog" };

function standing(post: Post, today: string) {
  if (!post.published) return { tone: "draft", text: "Draft" };
  return isLive(post, today) ? { tone: "live", text: "On the website" } : { tone: "later", text: `Appears on ${shortDay(post.date)}` };
}

/** Every post, the newest first, with what the blog could say next. */
export default async function BlogDeskPage() {
  await requireAdmin("/admin/blog");
  const today = todayInIndia();
  const [posts, calendar, notices] = await Promise.all([loadPosts(), calendarOn(today), freshNotices()]);
  const live = posts.filter((post) => isLive(post, today)).length;
  const drafts = posts.filter((post) => !post.published).length;
  const ideas = postIdeas({
    today,
    days: calendar.year.months.flatMap((month) => month.days),
    special: notices.days,
    titles: posts.map((post) => post.title),
  });

  return (
    <>
      <PageHead
        title="Blog"
        line={`${live === 0 ? "Nothing" : live} on the website${drafts > 0 ? `, ${drafts} ${drafts === 1 ? "draft" : "drafts"}` : ""}. Parents read it at ${liveUrl.replace(/^https?:\/\//, "")}/blog.`}
      >
        <Link href="/admin/blog/new" className="btn btn-green" prefetch={false}>
          Write a post
        </Link>
      </PageHead>

      <Unfinished known={posts.map((post) => ({ id: post.id, savedAt: post.savedAt }))} />

      {ideas.length > 0 && (
        <section className="ideas" aria-labelledby="ideas-title">
          <h2 id="ideas-title">What parents would like to read next</h2>
          <ul>
            {ideas.map((idea) => (
              <li key={idea.title}>
                <Link href={`/admin/blog/new?${new URLSearchParams({ title: idea.title, start: idea.start })}`} prefetch={false}>
                  <strong>{idea.title}</strong>
                  <span>{idea.why}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="entries">
        {posts.map((post) => {
          const state = standing(post, today);
          const link = `/blog/${post.slug}`;
          return (
            <li key={post.id} className="entry">
              <Leaf day={post.date || post.savedAt.slice(0, 10) || today} tone={state.tone === "live" ? "green" : state.tone === "later" ? "yellow" : undefined} />
              <div className="entry-words">
                <h2>
                  <Link href={`/admin/blog/${post.id}`}>{post.title || "Untitled"}</Link>
                </h2>
                <p>
                  <span className="entry-state" data-tone={state.tone}>
                    {state.text}
                  </span>
                </p>
              </div>
              <div className="entry-tools">
                <Link href={`/admin/blog/${post.id}`} className="step">
                  Change<span className="sr-only"> {post.title}</span>
                </Link>
                {state.tone === "live" && (
                  <>
                    <a href={link} className="step" {...newTab}>
                      Open<span className="sr-only"> {post.title} (opens in a new tab)</span>
                    </a>
                    <a href={shareLink(postMessage(post.title, `${liveUrl}${link}`))} className="step" {...external}>
                      Send on WhatsApp<span className="sr-only">: {post.title} (opens in a new tab)</span>
                    </a>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {posts.length === 0 && <p className="desk-clear">No posts yet. Write the first one.</p>}
    </>
  );
}
