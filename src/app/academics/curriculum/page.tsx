import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SubjectList } from "@/components/SubjectList";
import { VisitBand } from "@/components/VisitBand";
import { classWiseCurriculum } from "@/content/academics";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Class-wise Subjects and Curriculum",
  description:
    "Subjects taught at ARISE Salem in kindergarten, Grades 1 to 5, Grades 6 to 10 and the science and commerce streams of Grades 11 and 12.",
  path: "/academics/curriculum",
  social: "academics",
});

const anchor = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");

export default function CurriculumPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Academics", path: "/academics" },
            { name: "Class-wise subjects", path: "/academics/curriculum" },
          ]}
        />
      </div>

      <header className="wrap section-tight">
        <h1 className="title-1">Subjects class by class</h1>
        <p className="lead mt-5">
          Kindergarten follows Montessori methods, Grades 1 to 5 use the CBSE-based LEAD curriculum, and Grades 6 to 12
          use NCERT textbooks. Tamizhini is used for Tamil from kindergarten to Grade 2.
        </p>
        <nav aria-label="Jump to a level" className="mt-6">
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {classWiseCurriculum.map((level) => (
              <li key={level.title}>
                <a href={`#${anchor(level.title)}`} className="text-link inline-block py-1">
                  {level.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="wrap pb-[var(--section)]">
        {classWiseCurriculum.map((level) => (
          <section key={level.title} id={anchor(level.title)} className="columns border-t border-rule py-12">
            <div>
              <h2 className="title-3">{level.title}</h2>
              <p className="fact mt-2">{level.grades}</p>
            </div>
            <SubjectList subjects={level.subjects} />
          </section>
        ))}
        <p className="border-t border-rule pt-8">
          Humanities subjects for Grades 11 and 12 are listed with the{" "}
          <Link href="/academics/senior-secondary#streams" className="text-link">
            senior secondary subject groups
          </Link>
          .
        </p>
      </div>

      <VisitBand photo="chemistry-lab-two-students" />
    </>
  );
}
