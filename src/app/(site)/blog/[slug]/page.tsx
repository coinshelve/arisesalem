import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CopyLink } from "@/components/blog/CopyLink";
import { Diary } from "@/components/blog/Diary";
import { PostBody } from "@/components/blog/PostBody";
import { PostPicture } from "@/components/blog/PostPicture";
import { JsonLd } from "@/components/JsonLd";
import { school } from "@/content/school";
import { minutesToRead, summaryOf, toneOf, type PostPhoto } from "@/lib/blog";
import { loadCards, loadPost } from "@/lib/blog-store";
import { dayParts, plainDay } from "@/lib/campaign";
import { external } from "@/lib/links";
import { findPicture } from "@/lib/media";
import { postMessage, shareLink } from "@/lib/replies";
import { absolute, liveUrl, pageMetadata, schoolId, type ShareImage } from "@/lib/seo";
import { smallWidth, uploadSmallHref } from "@/lib/settings";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await loadCards()).map(({ slug }) => ({ slug }));
}

/**
 * The picture a shared link shows. An uploaded photograph has a JPEG of its own for this; one of
 * the school's own goes through Next's image route, which gives a JPEG to a chat app that cannot
 * show anything newer.
 */
function shareImage(photo: PostPhoto | null): ShareImage | undefined {
  if (photo?.from === "upload") {
    const width = Math.min(photo.upload.width, smallWidth);
    return { url: uploadSmallHref(photo.upload), width, height: Math.round((photo.upload.height / photo.upload.width) * width), alt: photo.alt };
  }
  const image = photo && findPicture(photo.id);
  if (!image) return undefined;
  return { url: `/_next/image?url=${encodeURIComponent(image.full)}&w=1200&q=75`, width: 1200, height: Math.round((image.height / image.width) * 1200), alt: image.alt };
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: summaryOf(post),
    path: `/blog/${post.slug}`,
    social: "life",
    image: shareImage(post.cover),
    article: { published: post.date, modified: post.savedAt.slice(0, 10) > post.date ? post.savedAt : post.date },
  });
}

export default async function PostPage({ params }: Props) {
  const post = await loadPost((await params).slug);
  if (!post) notFound();

  const path = `/blog/${post.slug}`;
  const tone = toneOf(post.id);
  const day = dayParts(post.date);
  const minutes = minutesToRead(post.blocks);
  const more = (await loadCards()).filter((other) => other.id !== post.id).slice(0, 3);
  const image = shareImage(post.cover);

  return (
    <>
      <JsonLd
        data={{
          "@type": "BlogPosting",
          "@id": `${absolute(path)}#post`,
          headline: post.title,
          description: summaryOf(post),
          datePublished: post.date,
          dateModified: post.savedAt.slice(0, 10) > post.date ? post.savedAt : post.date,
          mainEntityOfPage: { "@id": `${absolute(path)}#webpage` },
          url: absolute(path),
          inLanguage: "en-IN",
          author: { "@type": "School", "@id": schoolId, name: school.name, url: absolute("/") },
          publisher: { "@id": schoolId },
          ...(image && { image: `${liveUrl}${image.url}` }),
        }}
      />
      <div className="wrap py-6">
        <Breadcrumbs
          trail={[
            { name: "Blog", path: "/blog" },
            { name: post.title, path },
          ]}
        />
      </div>

      <article aria-labelledby="post-title">
        <header className="post-top" data-tone={tone}>
          {post.cover && <PostPicture photo={post.cover} sizes="(min-width: 64rem) 66vw, 100vw" className="post-cover" priority />}
          <div className="post-slab">
            <p className="post-date">
              <time dateTime={post.date}>{plainDay(post.date)}</time>, {minutes} minute read
            </p>
            <h1 id="post-title" className="post-title">
              {post.title}
            </h1>
            {post.summary && <p className="post-summary">{post.summary}</p>}
          </div>
        </header>

        <div className="post-main" data-tone={tone}>
          <PostBody blocks={post.blocks} />
          <aside className="post-aside" aria-labelledby="send-title">
            <p className="post-leaf" aria-hidden="true">
              <span className="leaf-number">{day.day}</span>
              <span className="leaf-words">{day.month}</span>
              <span className="leaf-words">{day.year}</span>
            </p>
            <h2 id="send-title">Send it to another parent</h2>
            <a href={shareLink(postMessage(post.title, `${liveUrl}${path}`))} className="btn btn-green" {...external}>
              WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <CopyLink href={`${liveUrl}${path}`} />
          </aside>
        </div>
      </article>

      {more.length > 0 && (
        <section className="wrap pb-(--section)" aria-labelledby="more-title">
          <div className="line-head mb-5">
            <h2 id="more-title" className="title-2">
              More from the blog
            </h2>
            {more.length > 2 && (
              <p>
                <Link href="/blog" className="link-arrow">
                  Every post
                </Link>
              </p>
            )}
          </div>
          <Diary posts={more} level="h3" from={1} />
        </section>
      )}
    </>
  );
}
