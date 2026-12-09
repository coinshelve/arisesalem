import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { activitiesByStage, otherSports } from "@/content/life";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sport: Martial Arts, Gymnastics, Yoga and Chess",
  description:
    "Sport at ARISE Salem: karate, taekwondo, silambam, gymnastics, yoga, chess, archery and horse riding by class, plus the Sports and Skill Expo.",
  path: "/life-at-arise/sports",
  social: "life",
});

const expo = [
  { id: "march-past-drum-major", ratio: "ratio-3x2" },
  { id: "expo-flame-lighting", ratio: "ratio-3x2" },
  { id: "expo-house-oath", ratio: "ratio-3x2" },
  { id: "medals-podium", ratio: "ratio-3x2" },
];

export default function SportsPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Life at ARISE", path: "/life-at-arise" },
            { name: "Sport", path: "/life-at-arise/sports" },
          ]}
        />
      </div>

      <header className="wrap pt-6">
        <Photo image={picture("karate-front-kick")} sizes="(min-width: 74rem) 82rem, 100vw" className="aspect-[4/3] md:aspect-[21/9]" priority />
        <div className="overlap-panel">
          <h1 className="title-1">Sport at ARISE</h1>
          <p className="lead mt-4">
            Physical education is for every child, with the emphasis on taking part, working together and building a
            habit that lasts.
          </p>
        </div>
      </header>

      <section className="section wrap" aria-labelledby="classes-title">
        <div className="columns">
          <h2 id="classes-title" className="title-2">
            What each class does
          </h2>
          <dl className="index-list">
            {activitiesByStage.map((row) => (
              <div key={row.classes}>
                <dt className="title-3 font-serif">{row.classes}</dt>
                <dd className="mt-1">{row.activities}</dd>
              </div>
            ))}
            <div>
              <dt className="title-3 font-serif">Also in the programme</dt>
              <dd className="mt-1">{otherSports.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section on-white" aria-labelledby="medals-title">
        <div className="wrap row">
          <figure>
            <Photo image={picture("kick-practice-on-court")} sizes="(min-width: 52rem) 55vw, 100vw" className="aspect-video" />
          </figure>
          <div>
            <h2 id="medals-title" className="title-2">
              Taekwondo, 2025–26
            </h2>
            <p className="mt-4">
              At the Salem Sahodaya meet, ARISE students won 8 gold, 1 silver and 3 bronze medals.
            </p>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="expo-title">
        <div className="columns mb-10">
          <h2 id="expo-title" className="title-2">
            Sports and Skill Expo
          </h2>
          <p className="lead">
            A march past by house, a torch and oath, displays from the youngest classes upwards, and medals to finish.
          </p>
        </div>
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
          {expo.map((item) => (
            <figure key={item.id}>
              <Photo image={picture(item.id)} sizes="(min-width: 40rem) 50vw, 100vw" className={`${item.ratio}`} />
            </figure>
          ))}
        </div>
        <p className="mt-8">
          <Link href="/gallery/sports-and-skill-expo" className="link-arrow">
            All expo photographs
          </Link>
        </p>
      </section>

      <VisitBand photo="karate-pair-kick" />
    </>
  );
}
