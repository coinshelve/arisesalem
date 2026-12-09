import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { gallery } from "@/content/gallery";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Photo Gallery",
  description:
    "Photographs from ARISE International School of Excellence, Salem: sport, the Sports and Skill Expo, laboratories, arts, clubs and the campus.",
  path: "/gallery",
  social: "life",
});

/** Uneven placement so the index reads like a spread, not a grid of cards. */
const placement = [
  "md:col-span-7",
  "md:col-span-5 md:mt-24",
  "md:col-span-5",
  "md:col-span-7 md:mt-16",
  "md:col-span-7",
  "md:col-span-5 md:mt-24",
];

export default function GalleryPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Gallery", path: "/gallery" }]} type="CollectionPage" />
      </div>

      <div className="wrap section-tight">
        <h1 className="title-1">Gallery</h1>
        <p className="lead mt-4">Photographs taken at the school: lessons, practice, performances and ordinary days.</p>

        <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-12">
          {gallery.map((group, index) => (
            <li key={group.slug} className={`group relative ${placement[index % placement.length]}`}>
              <Photo
                image={picture(group.cover)}
                sizes="(min-width: 52rem) 55vw, 100vw"
                className="ratio-3x2"
                priority={index === 0}
              />
              <h2 className="title-3 mt-4">
                <Link
                  href={`/gallery/${group.slug}`}
                  className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {group.title}
                </Link>
              </h2>
              <p className="small mt-1 text-muted">{group.albums.map((album) => album.title).join(", ")}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
