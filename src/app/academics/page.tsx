import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { stages, type StageSlug } from "@/content/academics";
import { schoolDay } from "@/content/admissions";
import { school } from "@/content/school";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Academics: CBSE Pre KG to Grade 12",
  description:
    "Curriculum at ARISE Salem: Montessori methods in kindergarten, the CBSE-based LEAD curriculum in Grades 1 to 5, NCERT from Grade 6, and senior secondary streams.",
  path: "/academics",
  social: "academics",
});

const rows: Record<StageSlug, { photo: string; points: string[] }> = {
  "early-years": {
    photo: "early-years-teacher-and-children",
    points: ["Montessori methods and play-based learning", "Learning spaces indoors and outdoors"],
  },
  primary: {
    photo: "science-expo-models",
    points: ["CBSE-based LEAD curriculum and enquiry-led lessons", "Student-led parent and tutor meetings"],
  },
  secondary: {
    photo: "biology-lab-microscopes",
    points: ["A specialist teacher for each subject, using NCERT textbooks", "Self-assessment and peer feedback"],
  },
  "senior-secondary": {
    photo: "physics-lab-group-practical",
    points: ["Science, commerce and humanities groups", "Mentorship, with NEET and JEE coaching"],
  },
};

export default function AcademicsPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Academics", path: "/academics" }]} type="CollectionPage" />
      </div>

      <header className="wrap section-tight">
        <div className="open-split-head">
          <h1 className="title-1">Academics, Pre&nbsp;KG to Grade&nbsp;12</h1>
          <p className="lead mt-5 lg:mt-0">
            ARISE is affiliated to {school.board}, New Delhi (No. {school.affiliationNumber}). The way lessons are taught
            changes as children grow; here is what each stage involves.
          </p>
        </div>
      </header>

      <section aria-label="Learning stages" className="wrap pb-[var(--section)]">
        <div className="grid gap-20 lg:gap-28">
          {stages.map((stage, index) => (
            <article key={stage.slug} className={index % 2 ? "row row-flip" : "row"}>
              <Photo
                image={picture(rows[stage.slug].photo)}
                sizes="(min-width: 52rem) 55vw, 100vw"
                className="ratio-3x2"
                priority={index === 0}
              />
              <div>
                <p className="fact">{stage.grades}</p>
                <h2 className="title-2 mt-1">{stage.name}</h2>
                <p className="mt-4">{stage.summary}</p>
                <ul className="index-list mt-5">
                  {rows[stage.slug].points.map((point) => (
                    <li key={point} className="!py-2.5">
                      {point}
                    </li>
                  ))}
                </ul>
                <p className="mt-6">
                  <Link href={`/academics/${stage.slug}`} className="link-arrow">
                    More about {stage.name}
                  </Link>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="day-title">
        <div className="wrap columns">
          <div>
            <h2 id="day-title" className="title-2">
              The school day
            </h2>
            <p className="lead mt-4">Timings from the 2025–26 handbook.</p>
          </div>
          <div>
            <dl className="index-list">
              {schoolDay.map((row) => (
                <div key={row.label} className="flex flex-wrap justify-between gap-x-6">
                  <dt>{row.label}</dt>
                  <dd className="font-bold">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              <Link href="/academics/curriculum" className="link-arrow">
                Subjects class by class
              </Link>
              <Link href="/resources" className="link-arrow">
                Handbook and calendar
              </Link>
            </p>
          </div>
        </div>
      </section>

      <VisitBand photo="chess-considering-a-move" />
    </>
  );
}
