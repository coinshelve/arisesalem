import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EventBanners } from "@/components/EventBanners";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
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
    photo: "karate-pair-kick",
    tone: "yellow",
    text: "Karate, taekwondo, silambam, gymnastics, yoga, chess, athletics and, from Grade 3, archery and horse riding.",
  },
  {
    title: "Arts and culture",
    href: "/life-at-arise/arts-and-culture",
    photo: "ace-fairy-chorus",
    tone: "burgundy",
    text: "The school band, instruments, dance, art and craft, and stage events in the courtyard.",
  },
  {
    title: "Clubs and skills",
    href: "/life-at-arise/clubs-and-skills",
    photo: "model-united-nations-delegation",
    tone: "blue",
    text: "Literary, maths, eco, scientist and startup clubs, coding, and Model United Nations.",
  },
] as const;

export default function LifePage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Life at ARISE", path: "/life-at-arise" }]} type="CollectionPage" />
      </div>

      <header className="wrap section-tight line-head">
        <h1 className="title-1">Life at ARISE</h1>
        <p>
          Much of what a child remembers happens between lessons: a first march past, a part in the dance, a move that wins the game.
        </p>
      </header>

      {/* Three ways in, each a photograph a parent can press */}
      <section aria-label="Areas of school life" className="wrap">
        <ul className="ways" {...reveal("stagger")}>
          {areas.map((area) => (
            <li key={area.title}>
              <Link href={area.href}>
                <Photo image={picture(area.photo)} sizes="(min-width: 64rem) 60vw, 100vw" reveal={false} />
                <span className="ways-words" data-tone={area.tone}>
                  <span className="ways-name">{area.title}</span>
                  <span>{area.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="events-title">
        <div className="wrap line-head">
          <h2 id="events-title" className="title-2">
            Through the school year
          </h2>
          <p>
            <Link href="/school-day#calendar" className="link-arrow">
              Every date in the calendar
            </Link>
          </p>
        </div>
        <EventBanners />
      </section>

      <VisitBand photo="expo-march-past" />
    </>
  );
}
