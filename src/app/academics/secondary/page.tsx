import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { StageActions } from "@/components/StageActions";
import { StageNav } from "@/components/StageNav";
import { SubjectList } from "@/components/SubjectList";
import { VisitBand } from "@/components/VisitBand";
import { stageBySlug } from "@/content/academics";
import { classTenResults } from "@/content/disclosure";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Middle and Secondary School, Grades 6 to 10",
  description:
    "Grades 6 to 10 at ARISE Salem: subject specialists, NCERT textbooks, continuous assessment, Artificial Intelligence, clubs and the CBSE Class 10 results.",
  path: "/academics/secondary",
  social: "academics",
});

const stage = stageBySlug.secondary;

export default function SecondaryPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Academics", path: "/academics" },
            { name: "Middle and Secondary", path: "/academics/secondary" },
          ]}
        />
      </div>

      {/* Collaborative: two working groups side by side under one heading. */}
      <header className="wrap section-tight">
        <div className="open-split-head">
          <div>
            <p className="fact">{stage.grades}</p>
            <h1 className="title-1 mt-2">Middle and Secondary School</h1>
          </div>
          <div className="mt-5 lg:mt-0">
            <p className="lead">
              Students move between specialist teachers, work together on practicals and take more charge of their own
              progress.
            </p>
            <StageActions className="mt-6" />
          </div>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-6">
          <Photo image={picture("biology-lab-microscopes")} sizes="(min-width: 40rem) 50vw, 100vw" className="ratio-3x2" priority />
          <Photo image={picture("physics-lab-group-practical")} sizes="(min-width: 40rem) 50vw, 100vw" className="ratio-3x2" />
        </div>
      </header>

      <section className="section on-white" aria-labelledby="approach-title">
        <div className="wrap columns">
          <h2 id="approach-title" className="title-2">
            Learning how to learn
          </h2>
          <div className="prose">
            <p>
              From Grade 6 the school uses NCERT textbooks. Each subject has its own teacher, and the curriculum asks
              students to use what they learn in one subject when working in another.
            </p>
            <p>
              The approach is student-centred: how to learn matters as much as what is learned. Problem-solving,
              critical thinking and collaboration are part of ordinary lessons, with self-assessment, peer support and
              direct conversations with tutors.
            </p>
          </div>
        </div>
      </section>

      <section className="section wrap columns" aria-labelledby="assessment-title">
        <h2 id="assessment-title" className="title-2">
          How progress is assessed
        </h2>
        <div>
          <ul className="index-list">
            <li>Continuous feedback, from daily observation to periodic reviews</li>
            <li>Periodic Assessments and two terminal examinations in the year</li>
            <li>Skills across academics, arts, sports and values, not marks alone</li>
            <li>Self-evaluation and peer feedback alongside the tutor&apos;s view</li>
            <li>Regular meetings between students, parents and teachers</li>
          </ul>
          <p className="mt-6">
            The CBSE Class 10 examination closes the stage. In March {classTenResults[0].year.slice(-4)},{" "}
            {classTenResults[0].passed} of {classTenResults[0].registered} students passed.{" "}
            <Link href="/resources/mandatory-public-disclosure#results" className="text-link">
              Published board results
            </Link>
          </p>
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="subjects-title">
        <div className="wrap columns">
          <div>
            <h2 id="subjects-title" className="title-2">
              What is taught
            </h2>
            <p className="mt-5">
              <Link href="/life-at-arise/clubs-and-skills" className="link-arrow">
                Clubs and skill programmes
              </Link>
            </p>
          </div>
          <SubjectList subjects={stage.subjects} />
        </div>
      </section>

      <StageNav current="secondary" />
      <VisitBand photo="chemistry-lab-pair-measuring" />
    </>
  );
}
