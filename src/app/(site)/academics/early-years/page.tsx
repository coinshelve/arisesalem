import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { StageActions } from "@/components/StageActions";
import { StageNav } from "@/components/StageNav";
import { pilesOf, SubjectShelf } from "@/components/SubjectShelf";
import { VisitBand } from "@/components/VisitBand";
import { stageBySlug } from "@/content/academics";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Kindergarten in Salem: Pre KG, LKG and UKG",
  description:
    "The Children's Hut at ARISE Salem: Montessori methods, play-based learning and indoor and outdoor spaces for Pre KG, LKG and UKG, with LKG admission at age four.",
  path: "/academics/early-years",
  social: "academics",
});

const stage = stageBySlug["early-years"];

export default function EarlyYearsPage() {
  return (
    <>
      <header className="open-bleed on-yellow">
        <div className="open-lead">
          <Breadcrumbs
            trail={[
              { name: "Academics", path: "/academics" },
              { name: "Early Years", path: "/academics/early-years" },
            ]}
          />
          <p className="fact">{stage.grades}</p>
          <h1 className="title-1">Early Years at the Children&apos;s Hut</h1>
          <p className="lead">
            The kindergarten has its own space and its own rule, &ldquo;Follow the Child&rdquo;: each child is guided at the pace they
            are ready for.
          </p>
          <StageActions />
        </div>
        <Photo image={picture("early-years-number-wall")} sizes="(min-width: 64rem) 50vw, 100vw" priority />
      </header>

      <section className="section wrap" aria-labelledby="learn-title">
        <h2 id="learn-title" className="title-2">
          Hands first, then words, then sums
        </h2>
        <div className="rooms mt-7" {...reveal("stagger")}>
          <figure className="room room-wide">
            <Photo image={picture("early-years-linking-cubes")} sizes="(min-width: 52rem) 60vw, 100vw" reveal={false} />
            <figcaption data-tone="yellow">
              <h3>Montessori methods</h3>
              <p>Self-directed work, things to hold and build, and play with others.</p>
            </figcaption>
          </figure>
          <figure className="room">
            <Photo image={picture("early-years-classroom-table")} sizes="(min-width: 52rem) 40vw, 100vw" reveal={false} />
            <figcaption data-tone="blue">
              <h3>Rooms, not rows</h3>
              <p>Miniatures and fantasy corners in place of rows of desks.</p>
            </figcaption>
          </figure>
          <figure className="room">
            <Photo image={picture("courtyard-morning-stretch")} sizes="(min-width: 52rem) 40vw, 100vw" reveal={false} />
            <figcaption data-tone="green">
              <h3>Big movements, small ones</h3>
              <p>Space set aside indoors and outdoors for both.</p>
            </figcaption>
          </figure>
          <figure className="room room-wide">
            <Photo image={picture("early-years-building-together")} sizes="(min-width: 52rem) 60vw, 100vw" reveal={false} />
            <figcaption data-tone="burgundy">
              <h3>Play, planned as a lesson</h3>
              <p>Mathematics, science, language, art and dance met through everyday play.</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="shelf-section" aria-labelledby="subjects-title">
        <SubjectShelf piles={pilesOf(stage.shelves)}>
          <h2 id="subjects-title" className="title-1">
            What is taught
          </h2>
          <p>Three piles, one for each part of the week.</p>
        </SubjectShelf>
      </section>

      <section className="section wrap" aria-labelledby="practical-title">
        <h2 id="practical-title" className="title-2">
          Before your child starts
        </h2>
        <dl className="keys mt-7">
          <div>
            <dt>Age for LKG</dt>
            <dd>
              <span className="key-figure">4 years</span>
              Completed on or before 31 May. For Pre KG, ask the office.
            </dd>
          </div>
          <div>
            <dt>Written test</dt>
            <dd>
              <span className="key-figure">None</span>
              LKG children are not tested on paper.
            </dd>
          </div>
          <div>
            <dt>Home time</dt>
            <dd>
              <span className="key-figure">3.15 pm</span>
              Kindergarten leaves a quarter of an hour before the other classes.
            </dd>
          </div>
          <div>
            <dt>Registration</dt>
            <dd>
              <span className="key-figure">November</span>
              Opens in the first week.{" "}
              <Link href="/admissions" className="text-link">
                How admission works
              </Link>
            </dd>
          </div>
        </dl>
      </section>

      <StageNav current="early-years" />
      <VisitBand photo="early-years-teacher-and-children" title="Bring your child to see the Children's Hut" />
    </>
  );
}
