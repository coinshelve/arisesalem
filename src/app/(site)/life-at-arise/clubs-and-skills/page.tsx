import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { Spread } from "@/components/Spread";
import { VisitBand } from "@/components/VisitBand";
import { clubs, skillProgrammes } from "@/content/life";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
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
      <div className="wrap pt-6 pb-5">
        <Breadcrumbs
          trail={[
            { name: "Life at ARISE", path: "/life-at-arise" },
            { name: "Clubs and skills", path: "/life-at-arise/clubs-and-skills" },
          ]}
        />
      </div>

      <header className="wrap stand">
        <Photo image={{ ...picture("science-expo-stall"), focus: "50% 12%" }} sizes="(min-width: 74rem) 82rem, 100vw" className="stand-photo" priority />
        <div className="stand-slab on-dark" data-tone="blue">
          <h1 className="title-1">Clubs and skills</h1>
          <p>Where students try things out: build a model, debate a resolution, write code or plan a small venture.</p>
        </div>
      </header>

      {/* Clubs and programmes as one wall: each name a brick as long as it needs to be */}
      <section className="section wrap" aria-labelledby="clubs-title">
        <h2 id="clubs-title" className="title-2">
          Seven clubs
        </h2>
        <ul className="wall mt-6" data-tone="blue" {...reveal("stagger")}>
          {clubs.map((club) => (
            <li key={club.name}>
              <strong>{club.name}</strong>
              {club.note && <span>{club.note}</span>}
            </li>
          ))}
        </ul>
        <h2 id="skills-title" className="title-2 mt-9">
          Skills taught for working life
        </h2>
        <ul className="wall mt-6" data-tone="green" {...reveal("stagger")}>
          {skillProgrammes.map((skill) => (
            <li key={skill}>
              <strong>{skill}</strong>
            </li>
          ))}
        </ul>
      </section>

      <Spread photo="model-united-nations-delegation" tone="burgundy" labelledBy="mun-title">
        <h2 id="mun-title" className="title-2">
          Three days at Model United Nations
        </h2>
        <p className="mt-4">
          An ARISE delegation took part in CHEMUN XIX at the American International School Chennai from 7 to 9 November 2025, on the
          theme Innovation in the Digital Age.
        </p>
        <p className="mt-5">
          <Link href="/gallery/clubs-and-skills" className="link-arrow">
            More from clubs and expos
          </Link>
        </p>
      </Spread>

      <div className="pt-[var(--section)]">
        <VisitBand photo="science-expo-transport-room" />
      </div>
    </>
  );
}
