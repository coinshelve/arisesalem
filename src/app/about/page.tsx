import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Evidence } from "@/components/Evidence";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { encodeFile, facultyDocument, staff } from "@/content/disclosure";
import { leadership } from "@/content/people";
import { school } from "@/content/school";
import { newTab } from "@/lib/links";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About the School and Its History",
  description:
    "ARISE International School of Excellence, Salem, grew from A.R. Matriculation School and took its new name in 2023. Its history, aims, leadership and teachers.",
  path: "/about",
  social: "about",
});

export default function AboutPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "About ARISE", path: "/about" }]} type="AboutPage" />
      </div>

      <header className="wrap section-tight">
        <div className="open-split-head">
          <h1 className="title-1">About ARISE</h1>
          <p className="lead mt-5 lg:mt-0">
            {school.name} is a {school.board} school in {school.address.locality}, {school.city}, with classes from{" "}
            {school.grades}.
          </p>
        </div>
        <figure className="mt-10">
          <Photo image={picture("student-leaders-house-flags")} sizes="(min-width: 74rem) 82rem, 100vw" className="aspect-[3/2] md:aspect-[20/9]" priority />
        </figure>
      </header>

      <section id="story" className="section on-white" aria-labelledby="story-title">
        <div className="wrap columns">
          <h2 id="story-title" className="title-2">
            How the school began
          </h2>
          <div className="prose">
            <p>
              A. Abdul Azeem and A. Raziya Begum set out to build a school for ordinary families, believing that the
              country moves forward when they are lifted through skilled education.
            </p>
            <p>
              The A.R. Educational Trust ran it as A.R. Matriculation School, with a commitment to serve underprivileged
              and economically weaker families in the community.
            </p>
            <p>
              After more than three and a half decades, the school was renamed {school.name} in 2023. It is affiliated to{" "}
              {school.board} up to senior secondary level, under affiliation number {school.affiliationNumber}, from 1
              April 2024 to 31 March 2029.
            </p>
          </div>
        </div>
      </section>

      <section className="section wrap row" aria-labelledby="aim-title">
        <figure>
          <Photo image={picture("ace-staff-on-stage")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
        </figure>
        <div>
          <h2 id="aim-title" className="title-2">
            What the school is for
          </h2>
          <div className="prose mt-5">
            <p>
              ARISE wants students to grow into confident people who can meet the challenges in their lives, with
              leadership, social and emotional skills alongside academic ones.
            </p>
            <p>
              Its 3S plan, Studies, Skills and Sports, prepares students for life, for work, for their families and for
              themselves.
            </p>
          </div>
          <p className="mt-6">
            <Link href="/about/educational-approach" className="link-arrow">
              The educational approach
            </Link>
          </p>
        </div>
      </section>

      <section id="leadership" className="section on-mist" aria-labelledby="leadership-title">
        <div className="wrap columns">
          <div>
            <h2 id="leadership-title" className="title-2">
              Leadership
            </h2>
            <p className="lead mt-4">
              The teaching team has {staff.totalTeachers} teachers, with {staff.specialEducators} special educators and{" "}
              {staff.counsellors} school counsellor.
            </p>
            <p className="mt-6">
              <a href={encodeFile(facultyDocument.file)} className="link-arrow" {...newTab}>
                Faculty details (PDF)
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
          <ul className="index-list">
            {leadership.map((person) => (
              <li key={person.name} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-6">
                <p className="fact !text-base">{person.role}</p>
                <div>
                  <p className="font-serif text-xl">{person.name}</p>
                  <p className="small text-muted">{person.qualifications}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="results" className="section on-white" aria-labelledby="results-title">
        <div className="wrap">
          <h2 id="results-title" className="title-2 mb-10">
            CBSE affiliation and board results
          </h2>
          <Evidence />
        </div>
      </section>

      <VisitBand photo="expo-band-on-the-path" />
    </>
  );
}
