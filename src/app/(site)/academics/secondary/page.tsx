import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { Spread } from "@/components/Spread";
import { StageActions } from "@/components/StageActions";
import { StageNav } from "@/components/StageNav";
import { pilesOf, SubjectShelf } from "@/components/SubjectShelf";
import { VisitBand } from "@/components/VisitBand";
import { stageBySlug } from "@/content/academics";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { latestResult } from "@/lib/settings";
import { loadSettings } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Middle and Secondary School, Grades 6 to 10",
  description:
    "Grades 6 to 10 at ARISE Salem: subject specialists, NCERT textbooks, continuous assessment, Artificial Intelligence, clubs and the CBSE Class 10 results.",
  path: "/academics/secondary",
  social: "academics",
});

const stage = stageBySlug.secondary;

export default async function SecondaryPage() {
  const ten = latestResult((await loadSettings()).results, "Class 10");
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

      {/* Collaborative: two working groups side by side, the words on a slab between them. */}
      <header className="wrap pair section-tight">
        <Photo image={picture("biology-lab-microscopes")} sizes="(min-width: 64rem) 50vw, 100vw" className="pair-one" priority />
        <Photo image={picture("physics-lab-group-practical")} sizes="(min-width: 64rem) 50vw, 100vw" className="pair-two" priority />
        <div className="pair-slab on-dark">
          <p className="fact">{stage.grades}</p>
          <h1 className="title-1">Middle and Secondary School</h1>
          <p className="mt-3">Specialist teachers, practicals worked out together, and students taking charge of their own progress.</p>
          <StageActions className="mt-5" />
        </div>
      </header>

      <section className="shelf-section" aria-labelledby="subjects-title">
        <SubjectShelf piles={pilesOf(stage.shelves)}>
          <h2 id="subjects-title" className="title-1">
            What is taught
          </h2>
          <p>
            From Grade 6, NCERT textbooks and a teacher for each subject.{" "}
            <Link href="/life-at-arise/clubs-and-skills" className="text-link">
              Clubs and skills
            </Link>
          </p>
        </SubjectShelf>
      </section>

      <section className="section on-yellow" aria-labelledby="assessment-title">
        <div className="wrap">
          <article className="report">
            <header>
              <h2 id="assessment-title" className="title-2">
                A report card with five lines, not one
              </h2>
            </header>
            <ol>
              <li>
                <h3>Every day</h3>
                <p>Teachers watch the work being done and give feedback on it.</p>
              </li>
              <li>
                <h3>Through the year</h3>
                <p>Periodic Assessments, and two terminal examinations.</p>
              </li>
              <li>
                <h3>By the student</h3>
                <p>Self-evaluation, and feedback from classmates.</p>
              </li>
              <li>
                <h3>Beyond marks</h3>
                <p>Arts, sports and values are assessed as well.</p>
              </li>
              <li>
                <h3>With you</h3>
                <p>Regular meetings of student, parent and teacher.</p>
              </li>
            </ol>
            <footer aria-hidden="true">
              <span>Teacher</span>
              <span>Student</span>
              <span>Parent</span>
            </footer>
          </article>
        </div>
      </section>

      {ten && (
        <Spread photo="biology-lab-microscope-pair" tone="burgundy" side="left" labelledBy="result-title">
          <h2 id="result-title" className="result-line">
            <span>
              {ten.passed} of {ten.registered}
            </span>{" "}
            passed Class 10
          </h2>
          <p className="mt-3">In the CBSE examination of {ten.year}, which closes this stage.</p>
          <p className="mt-5">
            <Link href="/about#results" className="link-arrow">
              Board results, year by year
            </Link>
          </p>
        </Spread>
      )}

      <StageNav current="secondary" />
      <VisitBand photo="chemistry-lab-pair-measuring" />
    </>
  );
}
