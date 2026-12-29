import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Lightbox, type LightboxItem } from "@/components/Lightbox";
import { Photo } from "@/components/Photo";
import { gallery, groupBySlug } from "@/content/gallery";
import { picture } from "@/lib/media";
import { phoneRows, wideRows } from "@/lib/photo-rows";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return gallery.map((group) => ({ category: group.slug }));
}

export async function generateMetadata({ params }: PageProps<"/gallery/[category]">): Promise<Metadata> {
  const group = groupBySlug((await params).category);
  if (!group) return {};
  return pageMetadata({
    title: `${group.title} Photographs`,
    description: `${group.intro} Photographs from ARISE International School of Excellence, Salem.`,
    path: `/gallery/${group.slug}`,
    social: group.slug === "campus" ? "campus" : "life",
  });
}

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default async function GalleryGroupPage({ params }: PageProps<"/gallery/[category]">) {
  const group = groupBySlug((await params).category);
  if (!group) notFound();

  const albums = group.albums.map((album) => {
    const photos = album.photos.map(picture);
    return { title: album.title, photos, phone: phoneRows(photos), wide: wideRows(photos) };
  });
  const items: LightboxItem[] = albums.flatMap((album) =>
    album.photos.map((photo) => ({
      src: photo.full,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      album: album.title,
    })),
  );
  const starts = albums.map((_, index) => albums.slice(0, index).reduce((sum, album) => sum + album.photos.length, 0));

  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Gallery", path: "/gallery" },
            { name: group.title, path: `/gallery/${group.slug}` },
          ]}
          type="CollectionPage"
        />
      </div>

      <div className="wrap section-tight">
        <div className="line-head">
          <h1 className="title-1">{group.title}</h1>
          <p className="lead">{group.intro}</p>
        </div>
        {albums.length > 1 && (
          <nav aria-label="Albums">
            <ul className="file-tabs">
              {albums.map((album) => (
                <li key={album.title}>
                  <a href={`#${anchor(album.title)}`}>{album.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <Lightbox items={items}>
          {albums.map((album, albumIndex) => (
            <section key={album.title} id={anchor(album.title)} className="album" aria-labelledby={`${anchor(album.title)}-title`}>
              <h2 id={`${anchor(album.title)}-title`} className={albums.length > 1 ? "title-3" : "sr-only"}>
                {album.title}
              </h2>
              <ul className="shots">
                {album.photos.map((photo, index) => {
                  const phone = album.phone[index];
                  const wide = album.wide[index];
                  const place = {
                    "--r": (photo.width / photo.height).toFixed(4),
                    "--phone-count": phone.count,
                    "--phone-share": phone.share.toFixed(5),
                    "--wide-count": wide.count,
                    "--wide-share": wide.share.toFixed(5),
                  } as CSSProperties;
                  return (
                    <li key={photo.id} className="shot" style={place}>
                      <a href={photo.full} data-shot={starts[albumIndex] + index}>
                        <Photo
                          image={photo}
                          sizes={`(min-width: 52rem) ${Math.ceil(wide.share * 92)}vw, ${Math.ceil(phone.share * 92)}vw`}
                          priority={albumIndex === 0 && index === 0}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </Lightbox>

        <nav aria-label="Other galleries" className="album">
          <h2 className="title-3">More photographs</h2>
          <ul className="file-tabs">
            {gallery
              .filter((other) => other.slug !== group.slug)
              .map((other) => (
                <li key={other.slug}>
                  <Link href={`/gallery/${other.slug}`}>{other.title}</Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
