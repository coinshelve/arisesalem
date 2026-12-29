import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Evidence } from "@/components/Evidence";
import { Portraits } from "@/components/Portraits";
import { Spread } from "@/components/Spread";
import { VisitBand } from "@/components/VisitBand";
import { encodeFile, facultyDocument, staff } from "@/content/disclosure";
import { school } from "@/content/school";
import { newTab } from "@/lib/links";
import { pageMetadata } from "@/lib/seo";
import { loadSettings } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About the School and Its History",
  description:
    "ARISE International School of Excellence, Salem, grew from A.R. Matriculation School and took its new name in 2023. Its history, aims, leadership and teachers.",
  path: "/about",
  social: "about",
});

export default async function AboutPage() {
  const settings = await loadSettings();
  return (
    <>
      <div className="wrap pt-6 pb-5">
        <Breadcrumbs trail={[{ name: "About ARISE", path: "/about" }]} type="AboutPage" />
      </div>

      <Spread as="header" photo="student-leaders-house-flags" priority>
        <h1 className="title-1">About ARISE</h1>
        <p className="lead mt-4">
          A {school.board} school in {school.address.locality}, {school.city}, from {school.grades}, raised by a family trust that has
          been teaching here for more than three and a half decades.
        </p>
      </Spread>

      {/* The school changed its name board once. Both boards, and what stood behind each. */}
      <section id="story" className="section wrap" aria-labelledby="story-title">
        <h2 id="story-title" className="title-2">
          One school, two name boards
        </h2>
        <div className="boards">
          <article className="board" data-tone="burgundy">
            <header>
              <p>The A.R. Educational Trust</p>
              <h3>A.R. Matriculation School</h3>
            </header>
            <p>
              A. Abdul Azeem and A. Raziya Begum set out to build a school for ordinary families, believing that the country moves
              forward when they are lifted through skilled education. The trust committed it to serving underprivileged and
              economically weaker families nearby.
            </p>
          </article>
          <article className="board" data-tone="blue">
            <header>
              <p>Since 2023</p>
              <h3>{school.name}</h3>
            </header>
            <p>
              After more than three and a half decades the school took its new name. It is affiliated to {school.board} up to senior
              secondary level, number {school.affiliationNumber}, from 1 April 2024 to 31 March 2029.
            </p>
          </article>
        </div>
      </section>

      <section id="leadership" className="section on-mist" aria-labelledby="leadership-title">
        <div className="wrap">
          <h2 id="leadership-title" className="title-2">
            The people who lead ARISE
          </h2>
          <Portraits people={settings.people} />
          <p className="staff-line">
            <span>
              With them: <strong>{staff.totalTeachers} teachers</strong>, <strong>{staff.specialEducators} special educators</strong> and{" "}
              <strong>{staff.counsellors} school counsellor</strong>.
            </span>
            <a href={encodeFile(facultyDocument.file)} className="link-arrow" {...newTab}>
              Faculty details (PDF)
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </section>

      <div className="spreads section">
        <Spread photo="ace-staff-on-stage" side="left" tone="yellow" labelledBy="aim-title">
          <h2 id="aim-title" className="title-2">
            Confident people, not only good marks
          </h2>
          <p className="mt-4">
            ARISE wants students to meet the challenges in their lives with leadership, social and emotional skills alongside
            academic ones. Its 3S plan, Studies, Skills and Sports, prepares them for life, for work, for their families and for
            themselves.
          </p>
          <p className="mt-5">
            <Link href="/about/educational-approach" className="btn btn-blue">
              The 3S plan
            </Link>
          </p>
        </Spread>
      </div>

      <section id="results" className="section on-mist" aria-labelledby="results-title">
        <div className="wrap">
          <h2 id="results-title" className="title-2 mb-7">
            CBSE affiliation and board results
          </h2>
          <Evidence results={settings.results} />
        </div>
      </section>

      <VisitBand photo="expo-band-on-the-path" />
    </>
  );
}
