import type { CSSProperties } from "react";
import Link from "next/link";
import { PostPicture } from "@/components/blog/PostPicture";
import { tones, type PostCard } from "@/lib/blog";
import { longDay } from "@/lib/campaign";
import { reveal } from "@/lib/motion";

/**
 * The school's newest posts, as a front page: the latest large, the ones before it beside it.
 * Drawn only once the school has written something itself (src/app/(site)/page.tsx).
 */
export function HomePosts({ posts }: { posts: PostCard[] }) {
  return (
    <section className="section on-mist" aria-labelledby="posts-title">
      <div className="wrap">
        <div className="line-head">
          <h2 id="posts-title" className="title-1">
            News from school
          </h2>
          <p>
            <Link href="/blog" className="link-arrow">
              All posts
            </Link>
          </p>
        </div>
        <ul className="news" data-count={posts.length} {...reveal("stagger")}>
          {posts.map((post, index) => (
            <li key={post.id} data-tone={tones[index % tones.length]} style={{ "--i": index } as CSSProperties}>
              {post.cover && <PostPicture photo={post.cover} alt="" sizes={index === 0 ? "(min-width: 64rem) 56vw, 100vw" : "(min-width: 64rem) 20vw, 38vw"} className="news-photo" />}
              <div className="news-words">
                <p>
                  <time dateTime={post.date}>{longDay(post.date)}</time>
                </p>
                <h3>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
