import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { pilesOf, SubjectShelf, type Pile } from "@/components/SubjectShelf";
import { VisitBand } from "@/components/VisitBand";
import { stages } from "@/content/academics";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Class-wise Subjects and Curriculum",
  description:
    "Subjects taught at ARISE Salem in kindergarten, Grades 1 to 5, Grades 6 to 10 and the science and commerce streams of Grades 11 and 12.",
  path: "/academics/curriculum",
  social: "academics",
});

/** The books behind each level's lessons, as the school's curriculum page gives them. */
const levels = [
  { slug: "early-years", title: "Kindergarten", books: "Montessori methods, with Tamizhini for Tamil" },
  { slug: "primary", title: "Junior School", books: "The CBSE-based LEAD curriculum, with Tamizhini for Tamil to Grade 2" },
  { slug: "secondary", title: "Middle School", books: "NCERT textbooks" },
] as const;

/** Grades 11 and 12, as the curriculum page lists the two streams. */
const senior: Pile[] = [
  {
    name: "Science",
    tone: "blue",
    top: "flask",
    books: ["Physics", "Chemistry", "Biology", "Mathematics", "Computer Science or Informatics Practices", "English"],
  },
  {
    name: "Commerce",
    tone: "yellow",
    top: "pencil",
    books: [
      "Accountancy",
      "Business Studies",
      "Economics",
      "Mathematics or Applied Mathematics",
      "Computer Science or Informatics Practices",
      "English",
    ],
  },
  { name: "In both", tone: "green", top: "ball", books: [{ name: "Psychology", note: "Optional" }, "Health and Physical Education"] },
];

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
        <nav aria-label="Jump to a level" className="mt-5">
          <ul className="jumps">
            {[...levels.map(({ slug, title }) => ({ slug, title })), { slug: "senior-secondary", title: "Senior School" }].map((level) => (
              <li key={level.slug}>
                <a href={`#${level.slug}`}>{level.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {levels.map((level) => {
        const stage = stages.find((item) => item.slug === level.slug)!;
        return (
          <section key={level.slug} id={level.slug} className="shelf-section" aria-labelledby={`${level.slug}-title`}>
            <SubjectShelf piles={pilesOf(stage.shelves)}>
              <h2 id={`${level.slug}-title`} className="title-1">
                {level.title}
              </h2>
              <p>
                <strong>{stage.grades}.</strong> {level.books}.
              </p>
            </SubjectShelf>
          </section>
        );
      })}

      <section id="senior-secondary" className="shelf-section" aria-labelledby="senior-title">
        <SubjectShelf piles={senior}>
          <h2 id="senior-title" className="title-1">
            Senior School
          </h2>
          <p>
            <strong>Grades 11 and 12.</strong> NCERT textbooks. The humanities group is with the{" "}
            <Link href="/academics/senior-secondary#streams" className="text-link">
              four subject groups
            </Link>
            .
          </p>
        </SubjectShelf>
      </section>

      <VisitBand photo="chemistry-lab-two-students" />
    </>
  );
}
