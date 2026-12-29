import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Spread } from "@/components/Spread";
import { VisitBand } from "@/components/VisitBand";
import { stages, type StageSlug } from "@/content/academics";
import { schoolDay } from "@/content/admissions";
import { school } from "@/content/school";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Academics: CBSE Pre KG to Grade 12",
  description:
    "Curriculum at ARISE Salem: Montessori methods in kindergarten, the CBSE-based LEAD curriculum in Grades 1 to 5, NCERT from Grade 6, and senior secondary streams.",
  path: "/academics",
  social: "academics",
});

const looks: Record<StageSlug, { photo: string; tone: "yellow" | "green" | "blue" | "burgundy"; text: string }> = {
  "early-years": {
    photo: "early-years-teacher-and-children",
    tone: "yellow",
    text: "The Children's Hut has its own rooms and its own play area. Montessori methods, with language, art and movement learned through play.",
  },
  primary: {
    photo: "science-expo-models",
    tone: "green",
    text: "The CBSE-based LEAD curriculum, lessons that start from a question, and parent meetings the children run themselves.",
  },
  secondary: {
    photo: "biology-lab-microscopes",
    tone: "blue",
    text: "A specialist teacher for each subject, NCERT textbooks, practical work in the laboratories, and Artificial Intelligence on the timetable.",
  },
  "senior-secondary": {
    photo: "physics-lab-group-practical",
    tone: "burgundy",
    text: "Science, commerce and humanities groups, a mentor for each student, and coaching for NEET and JEE.",
  },
};

export default function AcademicsPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Academics", path: "/academics" }]} type="CollectionPage" />
      </div>

      <header className="wrap section-tight line-head">
        <h1 className="title-1">Academics, Pre&nbsp;KG to Grade&nbsp;12</h1>
        <p>
          Affiliated to {school.board}, New Delhi (No. {school.affiliationNumber}). The board stays the same; the way lessons are
          taught changes as children grow.
        </p>
      </header>

      <div className="spreads">
        {stages.map((stage, index) => (
          <Spread
            key={stage.slug}
            as="article"
            photo={looks[stage.slug].photo}
            tone={looks[stage.slug].tone}
            side={index % 2 ? "left" : "right"}
            priority={index === 0}
          >
            <p className="spread-over">{stage.grades}</p>
            <h2 className="title-2">{stage.name}</h2>
            <p className="mt-3">{looks[stage.slug].text}</p>
            <p className="mt-5">
              <Link href={`/academics/${stage.slug}`} className="link-arrow">
                Subjects and practical details
              </Link>
            </p>
          </Spread>
        ))}
      </div>

      <section className="section wrap" aria-labelledby="day-title">
        <div className="line-head">
          <h2 id="day-title" className="title-2">
            The school day
          </h2>
          <p>
            <Link href="/school-day" className="link-arrow">
              Hour by hour, with the calendar
            </Link>
          </p>
        </div>
        <dl className="clock-row">
          {schoolDay.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <VisitBand photo="chess-considering-a-move" />
    </>
  );
}
