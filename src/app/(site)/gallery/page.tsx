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

export default function GalleryPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Gallery", path: "/gallery" }]} type="CollectionPage" />
      </div>

      <div className="wrap section-tight">
        <div className="line-head">
          <h1 className="title-1">Gallery</h1>
          <p className="lead">Photographs taken at the school: lessons, practice, performances and ordinary days.</p>
        </div>

        <ul className="places places-six">
          {gallery.map((group, index) => (
            <li key={group.slug} className="place">
              <Photo
                image={picture(group.cover)}
                sizes={index === 2 || index === 3 ? "(min-width: 64rem) 25vw, 50vw" : "(min-width: 64rem) 50vw, 100vw"}
                priority={index === 0}
              />
              <div className="place-plate">
                <h2>
                  <Link href={`/gallery/${group.slug}`}>{group.title}</Link>
                </h2>
                <p>{group.albums.reduce((sum, album) => sum + album.photos.length, 0)} photographs</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
