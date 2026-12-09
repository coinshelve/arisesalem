import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { events } from "@/content/life";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Arts and Culture: Band, Dance, Art and Events",
  description:
    "The school band, instruments, dance, art and craft and the cultural events at ARISE International School of Excellence, Salem.",
  path: "/life-at-arise/arts-and-culture",
  social: "life",
});

export default function ArtsPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Life at ARISE", path: "/life-at-arise" },
            { name: "Arts and culture", path: "/life-at-arise/arts-and-culture" },
          ]}
        />
      </div>

      <header className="wrap open-side section-tight">
        <div className="open-lead">
          <h1 className="title-1">Arts and culture</h1>
          <p className="lead">
            Music, dance, art and craft are timetabled subjects, and they have somewhere to go: the band, the courtyard
            stage and the school&apos;s own events.
          </p>
        </div>
        <Photo image={picture("ace-dance-ensemble")} sizes="(min-width: 64rem) 55vw, 100vw" className="ratio-3x2" priority />
      </header>

      <section className="section on-white" aria-labelledby="band-title">
        <div className="wrap row row-flip">
          <figure>
            <Photo image={picture("ace-band-in-uniform")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
          </figure>
          <div>
            <h2 id="band-title" className="title-2">
              Band and music
            </h2>
            <p className="mt-4">
              Students learn instruments, rhythm and singing. The band leads the march past at school events.
            </p>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="stage-title">
        <h2 id="stage-title" className="title-2 mb-8">
          On the stage
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
          <figure className="col-span-2 md:col-span-7">
            <Photo image={picture("ace-folk-costumes")} sizes="(min-width: 52rem) 58vw, 100vw" className="ratio-3x2" />
          </figure>
          <figure className="md:col-span-5 md:mt-24">
            <Photo image={picture("ace-wings-solo")} sizes="(min-width: 52rem) 42vw, 50vw" className="ratio-4x3" />
          </figure>
          <figure className="md:col-span-5">
            <Photo image={picture("stage-folk-dance")} sizes="(min-width: 52rem) 42vw, 50vw" className="ratio-4x5" />
          </figure>
          <figure className="col-span-2 md:col-span-7 md:mt-16">
            <Photo image={picture("graduation-performers")} sizes="(min-width: 52rem) 58vw, 100vw" className="ratio-3x2" />
          </figure>
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="events-title">
        <div className="wrap columns">
          <div>
            <h2 id="events-title" className="title-2">
              School events
            </h2>
            <p className="mt-6">
              <Link href="/gallery/arts-and-events" className="link-arrow">
                Photographs from events
              </Link>
            </p>
          </div>
          <ul className="subject-list">
            {events.map((event) => (
              <li key={event}>{event}</li>
            ))}
          </ul>
        </div>
      </section>

      <VisitBand photo="graduation-class-photo" />
    </>
  );
}
