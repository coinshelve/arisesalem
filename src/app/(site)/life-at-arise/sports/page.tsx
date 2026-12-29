import Link from "next/link";
import type { CSSProperties } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { Spread } from "@/components/Spread";
import { VisitBand } from "@/components/VisitBand";
import { activityYears, otherSports } from "@/content/life";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sport: Martial Arts, Gymnastics, Yoga and Chess",
  description:
    "Sport at ARISE Salem: karate, taekwondo, silambam, gymnastics, yoga, chess, archery and horse riding by class, plus the Sports and Skill Expo.",
  path: "/life-at-arise/sports",
  social: "life",
});

const expo = ["march-past-drum-major", "expo-flame-lighting", "expo-house-oath", "medals-podium", "expo-green-ball-drill"];

/** The Salem Sahodaya taekwondo meet, 2025–26 */
const medals = [
  { metal: "Gold", won: 8 },
  { metal: "Silver", won: 1 },
  { metal: "Bronze", won: 3 },
];

/** What each age does: everything from the years below, with what starts at this age on top. */
const towers = activityYears.map((stage, index) => ({
  classes: stage.classes,
  adds: stage.adds as readonly string[],
  keeps: activityYears.slice(0, index).flatMap((earlier) => earlier.adds as readonly string[]),
  optional: ("optional" in stage ? stage.optional : []) as readonly string[],
}));

export default function SportsPage() {
  return (
    <>
      <div className="wrap pt-6 pb-5">
        <Breadcrumbs
          trail={[
            { name: "Life at ARISE", path: "/life-at-arise" },
            { name: "Sport", path: "/life-at-arise/sports" },
          ]}
        />
      </div>

      <header className="wrap stand">
        <Photo image={picture("karate-front-kick")} sizes="(min-width: 74rem) 82rem, 100vw" className="stand-photo" priority />
        <div className="stand-slab" data-tone="yellow">
          <h1 className="title-1">Sport at ARISE</h1>
          <p>Physical education is for every child: taking part, working together, and a habit that lasts longer than school.</p>
        </div>
      </header>

      <section className="section wrap" aria-labelledby="classes-title">
        <div className="line-head">
          <h2 id="classes-title" className="title-2">
            The older the child, the taller the list
          </h2>
          <p>
            <span className="towers-key" aria-hidden="true" /> starts at this age
          </p>
        </div>
        <ol className="towers" {...reveal("stagger")}>
          {towers.map((tower, index) => (
            <li key={tower.classes} style={{ "--i": index } as CSSProperties}>
              <h3>{tower.classes}</h3>
              <ul>
                {[...tower.adds].reverse().map((sport) => (
                  <li key={sport} data-new="">
                    {sport}
                    <span className="sr-only"> (starts at this age)</span>
                    {tower.optional.includes(sport) && <small>optional</small>}
                  </li>
                ))}
                {[...tower.keeps].reverse().map((sport) => (
                  <li key={sport}>
                    {sport}
                    {tower.optional.includes(sport) && <small>optional</small>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="towers-also">
          <strong>Also played at ARISE:</strong> {otherSports.join(", ")}.
        </p>
      </section>

      <Spread photo="kick-practice-on-court" side="left" labelledBy="medals-title">
        <h2 id="medals-title" className="title-2">
          Twelve taekwondo medals in one meet
        </h2>
        <dl className="medals">
          {medals.map(({ metal, won }) => (
            <div key={metal} data-metal={metal.toLowerCase()}>
              <dt>{metal}</dt>
              <dd>
                <span>{won}</span>
                <span className="medal-discs" aria-hidden="true">
                  {Array.from({ length: won }, (_, index) => (
                    <i key={index} />
                  ))}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">Won by ARISE students at the Salem Sahodaya meet, 2025–26.</p>
      </Spread>

      <section className="section wrap" aria-labelledby="expo-title">
        <div className="line-head">
          <h2 id="expo-title" className="title-2">
            Sports and Skill Expo
          </h2>
          <p>A march past by house, a torch and oath, displays from the youngest classes upwards, and medals to finish.</p>
        </div>
        <div className="mosaic">
          {expo.map((id) => (
            <Photo key={id} image={picture(id)} sizes="(min-width: 52rem) 50vw, 100vw" />
          ))}
        </div>
        <p className="mt-6">
          <Link href="/gallery/sports-and-skill-expo" className="link-arrow">
            All expo photographs
          </Link>
        </p>
      </section>

      <VisitBand photo="karate-pair-kick" />
    </>
  );
}
