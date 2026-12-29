import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { Spread } from "@/components/Spread";
import { StageActions } from "@/components/StageActions";
import { StageNav } from "@/components/StageNav";
import { SubjectShelf, type Pile } from "@/components/SubjectShelf";
import { VisitBand } from "@/components/VisitBand";
import { seniorGroups, stageBySlug } from "@/content/academics";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { latestResult } from "@/lib/settings";
import { loadSettings } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Senior Secondary Streams, Grades 11 and 12",
  description:
    "Grade 11 and 12 subject groups at ARISE Salem: science, commerce and humanities, with mentorship, NEET and JEE coaching and published Class 12 results.",
  path: "/academics/senior-secondary",
  social: "academics",
});

const stage = stageBySlug["senior-secondary"];

/** Each group is a pile standing on English, which every group takes. */
const looks: Array<Pick<Pile, "tone" | "top">> = [
  { tone: "blue", top: "flask" },
  { tone: "green", top: "cube" },
  { tone: "yellow", top: "pencil" },
  { tone: "burgundy", top: "ball" },
];
const piles: Pile[] = seniorGroups.map((group, index) => ({
  name: group.stream,
  note: group.group,
  ...looks[index],
  books: [...group.subjects, "English"],
}));

export default async function SeniorSecondaryPage() {
  const twelve = latestResult((await loadSettings()).results, "Class 12");
  return (
    <>
      <header className="open-bleed on-dark">
        <div className="open-lead">
          <Breadcrumbs
            trail={[
              { name: "Academics", path: "/academics" },
              { name: "Senior Secondary", path: "/academics/senior-secondary" },
            ]}
          />
          <p className="fact">{stage.grades}</p>
          <h1 className="title-1">Senior Secondary</h1>
          <p className="lead">
            Four subject groups across science, commerce and humanities, taught with personal guidance towards higher education.
          </p>
          <StageActions />
        </div>
        <Photo image={picture("physics-lab-circuit")} sizes="(min-width: 64rem) 50vw, 100vw" priority />
      </header>

      <section id="streams" className="shelf-section" aria-labelledby="streams-title">
        <div className="wrap line-head">
          <h2 id="streams-title" className="title-1">
            Four groups to choose from
          </h2>
          <p>English is the base of every one, and everyone takes Health and Physical Education.</p>
        </div>
        <SubjectShelf piles={piles} />
        <p className="wrap shelf-note">
          Psychology is an optional subject with the science and commerce groups. The 2025–26 handbook also lists Entrepreneurship as a commerce option. Ask
          admissions which combinations are open for the coming year.
        </p>
      </section>

      <section id="neet-jee" className="section wrap" aria-labelledby="neet-title">
        <div className="line-head">
          <h2 id="neet-title" className="title-2">
            NEET and JEE coaching
          </h2>
          <p>Physics, chemistry, biology and mathematics, alongside board preparation.</p>
        </div>
        <ol className="chain">
          <li>
            <h3>Learn</h3>
            <p>Concept work in the core subjects, with study material</p>
          </li>
          <li>
            <h3>Test</h3>
            <p>Topic-wise tests, assignments and full mock tests</p>
          </li>
          <li>
            <h3>Review</h3>
            <p>Review sessions, and doubts cleared with experienced teachers</p>
          </li>
          <li>
            <h3>Speed up</h3>
            <p>Practice for accuracy against the clock</p>
          </li>
          <li>
            <h3>Apply</h3>
            <p>Career counselling and help with entrance applications</p>
          </li>
        </ol>
      </section>

      <Spread photo="biology-lab-microscope-pair" tone="yellow" labelledBy="guidance-title">
        <h2 id="guidance-title" className="title-2">
          A mentor for what comes next
        </h2>
        <p className="mt-4">
          Mentors help each student see their strengths and where they need support, and plan for college and entrance examinations.
          Clubs and projects give room to practise leadership and enterprise.
        </p>
        {twelve && (
          <p className="mt-4">
            In {twelve.year}, {twelve.passed} of {twelve.registered} students passed the CBSE Class 12 examination.{" "}
            <Link href="/about#results" className="text-link">
              Board results
            </Link>
          </p>
        )}
      </Spread>

      <StageNav current="senior-secondary" />
      <VisitBand photo="chemistry-lab-burette" />
    </>
  );
}
