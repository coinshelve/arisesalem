import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { StageNav } from "@/components/StageNav";
import { VisitBand } from "@/components/VisitBand";
import { seniorGroups, stageBySlug } from "@/content/academics";
import { classTwelveResults } from "@/content/disclosure";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Senior Secondary Streams, Grades 11 and 12",
  description:
    "Grade 11 and 12 subject groups at ARISE Salem: science, commerce and humanities, with mentorship, NEET and JEE coaching and published Class 12 results.",
  path: "/academics/senior-secondary",
  social: "academics",
});

const stage = stageBySlug["senior-secondary"];

export default function SeniorSecondaryPage() {
  const [twelve] = classTwelveResults;

  return (
    <>
      {/* Confident: a dark opening with one focused photograph. */}
      <div className="on-dark">
        <div className="wrap pt-6">
          <Breadcrumbs
            trail={[
              { name: "Academics", path: "/academics" },
              { name: "Senior Secondary", path: "/academics/senior-secondary" },
            ]}
          />
        </div>
        <header className="wrap open-side section-tight">
          <div className="open-lead">
            <p className="fact">{stage.grades}</p>
            <h1 className="title-1">Senior Secondary</h1>
            <p className="lead">
              Four subject groups across science, commerce and humanities, taught with personal guidance towards higher
              education.
            </p>
            <div className="actions">
              <a href="#streams" className="btn btn-primary">
                The subject groups
              </a>
              <Link href="/admissions/enquiry" className="btn btn-line">
                Ask about Grade 11
              </Link>
            </div>
          </div>
          <Photo image={picture("physics-lab-circuit")} sizes="(min-width: 64rem) 55vw, 100vw" className="ratio-3x2" priority />
        </header>
      </div>

      <section id="streams" className="section wrap" aria-labelledby="streams-title">
        <h2 id="streams-title" className="title-2">
          Subject groups
        </h2>
        <p className="lead mt-4">Every group includes English.</p>
        <div className="table-scroll mt-8" role="region" aria-label="Subject groups table" tabIndex={0}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Group</th>
                <th scope="col">Stream</th>
                <th scope="col">Subjects with English</th>
              </tr>
            </thead>
            <tbody>
              {seniorGroups.map((group) => (
                <tr key={group.group}>
                  <th scope="row" className="sm:whitespace-nowrap">
                    {group.group.replace(" and ", " and ")}
                  </th>
                  <td>{group.stream}</td>
                  <td>{group.subjects.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small mt-5 max-w-3xl text-muted">
          Psychology is an optional subject, and Health and Physical Education is taken by all. The 2025–26 handbook also
          lists Entrepreneurship as a commerce option. Ask admissions which combinations are open for the coming year.
        </p>
      </section>

      <section className="section on-white" aria-labelledby="guidance-title">
        <div className="wrap row">
          <figure>
            <Photo image={picture("biology-lab-microscope-pair")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
          </figure>
          <div>
            <h2 id="guidance-title" className="title-2">
              Guidance for what comes next
            </h2>
            <div className="prose mt-5">
              <p>
                Mentors help each student work out their strengths and where they need support, and plan for college and
                entrance examinations.
              </p>
              <p>Clubs and projects give room to practise leadership and entrepreneurship outside the syllabus.</p>
              <p>
                In March {twelve.year.slice(-4)}, {twelve.passed} of {twelve.registered} students passed the CBSE Class 12
                examination.{" "}
                <Link href="/resources/mandatory-public-disclosure#results">Published board results</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="neet-jee" className="section on-mist" aria-labelledby="neet-title">
        <div className="wrap columns">
          <div>
            <h2 id="neet-title" className="title-2">
              NEET and JEE coaching
            </h2>
            <p className="lead mt-4">
              Preparation in physics, chemistry, biology and mathematics for students aiming at medical and engineering
              entrance examinations.
            </p>
          </div>
          <ul className="index-list">
            <li>Concept work in the core subjects alongside board examination preparation</li>
            <li>Topic-wise tests, assignments and full mock tests with review sessions</li>
            <li>Practice for speed and accuracy</li>
            <li>Doubt-clearing and mentoring sessions with experienced faculty</li>
            <li>Study material, career counselling and help with entrance applications</li>
          </ul>
        </div>
      </section>

      <StageNav current="senior-secondary" />
      <VisitBand photo="chemistry-lab-burette" />
    </>
  );
}
