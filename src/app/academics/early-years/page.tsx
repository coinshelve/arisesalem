import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { StageNav } from "@/components/StageNav";
import { SubjectList } from "@/components/SubjectList";
import { VisitBand } from "@/components/VisitBand";
import { stageBySlug } from "@/content/academics";
import { picture } from "@/lib/media";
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
      {/* Quiet ground in a tint of the logo blue, photograph set to one side. */}
      <div className="on-mist">
        <div className="wrap pt-6">
          <Breadcrumbs
            trail={[
              { name: "Academics", path: "/academics" },
              { name: "Early Years", path: "/academics/early-years" },
            ]}
          />
        </div>
        <header className="wrap open-side section-tight">
          <div className="open-lead">
            <p className="fact">{stage.grades}</p>
            <h1 className="title-1">Early Years at the Children&apos;s Hut</h1>
            <p className="lead">
              The kindergarten has its own space and its own rule of thumb, &ldquo;Follow the Child&rdquo;: each child is
              guided at the pace they are ready for.
            </p>
            <div className="actions">
              <Link href="/admissions/enquiry" className="btn btn-primary">
                Enquire about kindergarten
              </Link>
              <Link href="/admissions/schedule-visit" className="btn btn-line">
                Schedule a visit
              </Link>
            </div>
          </div>
          <Photo
            image={picture("early-years-number-wall")}
            sizes="(min-width: 64rem) 55vw, 100vw"
            className="ratio-4x3"
            priority
          />
        </header>
      </div>

      <section className="section wrap columns" aria-labelledby="learn-title">
        <h2 id="learn-title" className="title-2">
          How young children learn here
        </h2>
        <div className="prose">
          <p>
            Kindergarten classes use Montessori methods, a child-centred approach built on self-directed learning,
            hands-on activity and collaborative play.
          </p>
          <p>
            Rooms are set up as learning spaces rather than rows of desks, with miniatures and fantasy corners that give
            imagination somewhere to go. Through play and exploration, children meet mathematics, science, language, art,
            culture and motor skills in everyday experiences.
          </p>
          <p>
            Creative play, language development, art and dance are part of the routine, each planned as a structured
            lesson. Indoor and outdoor areas are set aside for the big and small movements young children need to
            practise.
          </p>
        </div>
      </section>

      <section className="wrap row pb-[var(--section)]" aria-label="In the classroom">
        <figure>
          <Photo image={picture("early-years-classroom-table")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
        </figure>
        <figure className="md:mt-20">
          <Photo image={picture("courtyard-morning-stretch")} sizes="(min-width: 52rem) 45vw, 100vw" className="ratio-4x3" />
        </figure>
      </section>

      <section className="section on-white" aria-labelledby="subjects-title">
        <div className="wrap columns">
          <div>
            <h2 id="subjects-title" className="title-2">
              What is taught
            </h2>
            <p className="lead mt-4">Kindergarten children also have gymnastics, karate, yoga and dance.</p>
          </div>
          <SubjectList subjects={stage.subjects} />
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="practical-title">
        <div className="wrap columns">
          <h2 id="practical-title" className="title-2">
            Practical details
          </h2>
          <dl className="index-list">
            <div>
              <dt className="font-bold">Age for LKG</dt>
              <dd>Four years or older on or before 31 May.</dd>
            </div>
            <div>
              <dt className="font-bold">Assessment</dt>
              <dd>There is no written test for LKG.</dd>
            </div>
            <div>
              <dt className="font-bold">Home time</dt>
              <dd>Kindergarten dispersal is at 3.15 pm.</dd>
            </div>
            <div>
              <dt className="font-bold">Registration</dt>
              <dd>
                Opens in the first week of November. <Link href="/admissions" className="text-link">How admission works</Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <StageNav current="early-years" />
      <VisitBand photo="early-years-linking-cubes" title="Bring your child to see the Children's Hut" />
    </>
  );
}
