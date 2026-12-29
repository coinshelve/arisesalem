import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { Spread } from "@/components/Spread";
import { VisitBand } from "@/components/VisitBand";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Arts and Culture: Band, Dance, Art and Events",
  description:
    "The school band, instruments, dance, art and craft and the cultural events at ARISE International School of Excellence, Salem.",
  path: "/life-at-arise/arts-and-culture",
  social: "life",
});

const stagePhotos = ["ace-folk-costumes", "ace-wings-solo", "graduation-performers", "expo-hoop-dance", "ace-fairy-chorus"];

export default function ArtsPage() {
  return (
    <>
      <div className="wrap pt-6 pb-5">
        <Breadcrumbs
          trail={[
            { name: "Life at ARISE", path: "/life-at-arise" },
            { name: "Arts and culture", path: "/life-at-arise/arts-and-culture" },
          ]}
        />
      </div>

      <Spread as="header" photo="ace-dance-ensemble" tone="burgundy" priority>
        <h1 className="title-1">Arts and culture</h1>
        <p className="lead mt-4">
          Music, dance, art and craft are on the timetable, and they have somewhere to go: the band, the courtyard stage and the
          school&apos;s own events.
        </p>
      </Spread>

      <section className="section wrap" aria-labelledby="stage-title">
        <div className="line-head">
          <h2 id="stage-title" className="title-2">
            On the stage
          </h2>
          <p>
            <Link href="/gallery/arts-and-events" className="link-arrow">
              All photographs from events
            </Link>
          </p>
        </div>
        <div className="mosaic">
          {stagePhotos.map((id) => (
            <Photo key={id} image={picture(id)} sizes="(min-width: 52rem) 50vw, 100vw" />
          ))}
        </div>
      </section>

      <Spread photo="ace-band-in-uniform" side="left" tone="blue" labelledBy="band-title">
        <h2 id="band-title" className="title-2">
          The band goes first
        </h2>
        <p className="mt-4">
          Students learn instruments, rhythm and singing, and the school band leads the march past at school events.
        </p>
        <p className="mt-5">
          <Link href="/life-at-arise" className="link-arrow">
            Events through the year
          </Link>
        </p>
      </Spread>

      <VisitBand photo="graduation-class-photo" />
    </>
  );
}
