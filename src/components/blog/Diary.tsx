import Link from "next/link";
import { PostPicture } from "./PostPicture";
import { tones, type PostCard } from "@/lib/blog";
import { dayParts, longDay } from "@/lib/campaign";

/** Posts as the lines of a diary: the day on a leaf, the title and first words, and the photograph. */
export function Diary({ posts, level: Title = "h2", from = 0 }: { posts: PostCard[]; level?: "h2" | "h3"; from?: number }) {
  return (
    <ul className="diary">
      {posts.map((post, index) => {
        const day = dayParts(post.date);
        return (
          <li key={post.id} data-tone={tones[(index + from) % tones.length]}>
            {post.cover && <PostPicture photo={post.cover} alt="" sizes="(min-width: 52rem) 27vw, 92vw" className="diary-photo" />}
            <p className="diary-day">
              <time dateTime={post.date}>
                <span className="leaf-number" aria-hidden="true">
                  {day.day}
                </span>
                <span className="leaf-words" aria-hidden="true">
                  {day.month.slice(0, 3)} {day.year}
                </span>
                <span className="sr-only">{longDay(post.date)}</span>
              </time>
            </p>
            <div className="diary-words">
              <Title className="diary-title">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </Title>
              {post.summary && <p>{post.summary}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
