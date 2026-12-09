import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { clubs, skillProgrammes } from "@/content/life";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Clubs and Skill Programmes",
  description:
    "Clubs, coding, artificial intelligence, Model United Nations and science expo work at ARISE International School of Excellence, Salem.",
  path: "/life-at-arise/clubs-and-skills",
  social: "life",
});

export default function ClubsPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Life at ARISE", path: "/life-at-arise" },
            { name: "Clubs and skills", path: "/life-at-arise/clubs-and-skills" },
          ]}
        />
      </div>

      <header className="wrap section-tight">
        <div className="open-split-head">
          <h1 className="title-1">Clubs and skills</h1>
          <p className="lead mt-5 lg:mt-0">
            Where students try things out: build a model, debate a resolution, write code or plan a small venture.
          </p>
        </div>
        <div className="mt-10 grid gap-3 md:grid-cols-[3fr_2fr] md:gap-5">
          <figure>
            <Photo image={picture("science-expo-models")} sizes="(min-width: 52rem) 60vw, 100vw" className="ratio-3x2" priority />
          </figure>
          <figure className="md:mt-16">
            <Photo image={picture("computer-lab-headphones")} sizes="(min-width: 52rem) 40vw, 100vw" className="ratio-3x2" />
          </figure>
        </div>
      </header>

      <section className="section on-white" aria-labelledby="clubs-title">
        <div className="wrap columns">
          <h2 id="clubs-title" className="title-2">
            Clubs
          </h2>
          <ul className="index-list">
            {clubs.map((club) => (
              <li key={club.name} className="flex flex-wrap items-baseline justify-between gap-x-6">
                <span className="font-serif text-xl">{club.name}</span>
                {club.note && <span className="small text-muted">{club.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section wrap columns" aria-labelledby="skills-title">
        <div>
          <h2 id="skills-title" className="title-2">
            Skill development programmes
          </h2>
          <p className="lead mt-4">The school encourages students to think as innovators and entrepreneurs.</p>
        </div>
        <ul className="subject-list">
          {skillProgrammes.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </section>

      <section className="section on-mist" aria-labelledby="mun-title">
        <div className="wrap row">
          <figure>
            <Photo image={picture("model-united-nations-delegation")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-4x3" />
          </figure>
          <div>
            <h2 id="mun-title" className="title-2">
              Model United Nations
            </h2>
            <p className="mt-4">
              An ARISE delegation took part in CHEMUN XIX at the American International School Chennai from 7 to 9
              November 2025, on the theme Innovation in the Digital Age.
            </p>
            <p className="mt-5">
              <Link href="/gallery/clubs-and-skills" className="link-arrow">
                More from clubs and expos
              </Link>
            </p>
          </div>
        </div>
      </section>

      <VisitBand photo="science-expo-transport-room" />
    </>
  );
}
