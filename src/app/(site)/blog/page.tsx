import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Diary } from "@/components/blog/Diary";
import { PostPicture } from "@/components/blog/PostPicture";
import { toneOf, type PostCard } from "@/lib/blog";
import { loadCards } from "@/lib/blog-store";
import { dayParts, plainDay } from "@/lib/campaign";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Blog: News and Photos from ARISE, Salem",
  description: "News, photographs and plain answers for parents from ARISE International School of Excellence, Salem.",
  path: "/blog",
  social: "life",
});

/** How many posts get a photograph and their first words. The rest are listed by month. */
const WITH_PHOTO = 9;

/** Posts under the month they carry, newest month first. */
function byMonth(posts: PostCard[]) {
  const months = new Map<string, PostCard[]>();
  for (const post of posts) {
    const { month, year } = dayParts(post.date);
    const name = `${month} ${year}`;
    months.set(name, [...(months.get(name) ?? []), post]);
  }
  return [...months];
}

export default async function BlogPage() {
  const [latest, ...rest] = await loadCards();
  const shown = rest.slice(0, WITH_PHOTO);
  const older = rest.slice(WITH_PHOTO);

  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Blog", path: "/blog" }]} type="CollectionPage" />
      </div>

      <header className="wrap section-tight line-head">
        <h1 className="title-1">The ARISE blog</h1>
        <p>{latest ? "What is happening at school, and plain answers to what parents ask us." : "The school's first post will appear here."}</p>
      </header>

      {latest && (
        <article className="post-top" data-tone={toneOf(latest.id)} aria-labelledby="latest-title">
          {latest.cover && <PostPicture photo={latest.cover} sizes="(min-width: 64rem) 66vw, 100vw" className="post-cover" priority />}
          <div className="post-slab">
            <p className="post-date">
              Latest post, <time dateTime={latest.date}>{plainDay(latest.date)}</time>
            </p>
            <h2 id="latest-title" className="post-title">
              <Link href={`/blog/${latest.slug}`} className="post-open">
                {latest.title}
              </Link>
            </h2>
            {latest.summary && <p className="post-summary">{latest.summary}</p>}
            <p className="post-read" aria-hidden="true">
              Read it
            </p>
          </div>
        </article>
      )}

      {shown.length > 0 && (
        <section className="wrap section" aria-label="More posts">
          <Diary posts={shown} from={1} />
        </section>
      )}

      {older.length > 0 && (
        <section className="wrap section" aria-labelledby="older-title">
          <h2 id="older-title" className="title-2">
            Older posts
          </h2>
          <div className="diary-older">
            {byMonth(older).map(([month, posts]) => (
              <div key={month}>
                <h3>{month}</h3>
                <ul>
                  {posts.map((post) => (
                    <li key={post.id}>
                      <Link href={`/blog/${post.slug}`}>
                        <span>{dayParts(post.date).day}</span>
                        {post.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
