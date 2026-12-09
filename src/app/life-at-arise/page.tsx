import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { events } from "@/content/life";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Life at ARISE: Sport, Arts, Clubs and Events",
  description:
    "Sport, music, dance, clubs, Model United Nations, science expos and school events at ARISE International School of Excellence, Salem.",
  path: "/life-at-arise",
  social: "life",
});

const areas = [
  {
    title: "Sport",
    href: "/life-at-arise/sports",
    photo: "silambam-practice-ground",
    text: "Karate, taekwondo, silambam, gymnastics, yoga, chess, athletics and, from Grade 3, archery and horse riding.",
    link: "Sport at ARISE",
  },
  {
    title: "Arts and culture",
    href: "/life-at-arise/arts-and-culture",
    photo: "ace-fairy-chorus",
    text: "The school band, instruments, dance, art and craft, and the stage events that bring families into the courtyard.",
    link: "Arts and culture",
  },
  {
    title: "Clubs and skills",
    href: "/life-at-arise/clubs-and-skills",
    photo: "model-united-nations-delegation",
    text: "Literary, maths, eco, scientist and startup clubs, coding, artificial intelligence and Model United Nations.",
    link: "Clubs and skills",
  },
];

export default function LifePage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Life at ARISE", path: "/life-at-arise" }]} type="CollectionPage" />
      </div>

      {/* Dynamic: one large moment with two beside it. */}
      <header className="wrap section-tight">
        <div className="open-split-head">
          <h1 className="title-1">Life at ARISE</h1>
          <p className="lead mt-5 lg:mt-0">
            Much of what a child remembers happens between lessons: a first march past, a part in the dance, a move that
            wins the game.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr] md:gap-5">
          <Photo
            image={picture("expo-green-ball-drill")}
            sizes="(min-width: 52rem) 66vw, 100vw"
            className="col-span-2 aspect-[3/2] md:col-span-1 md:row-span-2 md:aspect-auto md:h-full"
            priority
          />
          <Photo image={picture("ace-dance-ensemble")} sizes="(min-width: 52rem) 33vw, 50vw" className="ratio-3x2" />
          <Photo image={picture("band-on-the-ground")} sizes="(min-width: 52rem) 33vw, 50vw" className="ratio-3x2" />
        </div>
      </header>

      <section aria-label="Areas of school life" className="wrap pb-[var(--section)]">
        <div className="grid gap-16 lg:gap-24">
          {areas.map((area, index) => (
            <article key={area.title} className={index % 2 ? "row row-flip" : "row"}>
              <Photo image={picture(area.photo)} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
              <div>
                <h2 className="title-2">{area.title}</h2>
                <p className="mt-4">{area.text}</p>
                <p className="mt-5">
                  <Link href={area.href} className="link-arrow">
                    {area.link}
                  </Link>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="events-title">
        <div className="wrap columns">
          <div>
            <h2 id="events-title" className="title-2">
              Through the school year
            </h2>
            <p className="lead mt-4">Events listed in the school handbook. Dates are shared with parents each year.</p>
            <p className="mt-6">
              <Link href="/gallery" className="link-arrow">
                Photographs in the gallery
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

      <VisitBand photo="expo-march-past" />
    </>
  );
}
