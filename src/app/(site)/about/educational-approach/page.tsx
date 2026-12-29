import Link from "next/link";
import type { CSSProperties } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Spread } from "@/components/Spread";
import { VisitBand } from "@/components/VisitBand";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "The 3S Framework: Studies, Skills and Sports",
  description:
    "What the 3S framework at ARISE Salem means: how Studies, Skills and Sports fit together, how teaching changes by stage and how children are assessed.",
  path: "/about/educational-approach",
  social: "about",
});

const strands = [
  {
    name: "Studies",
    tone: "blue",
    photo: "chemistry-lab-pair-measuring",
    text: "The CBSE curriculum, taught through enquiry and practical work. Lesson plans are tied to larger ideas, so what is learned in one subject carries into another.",
    link: { href: "/academics", label: "Academic stages" },
  },
  {
    name: "Skills",
    tone: "green",
    photo: "computer-lab-headphones",
    text: "Coding and artificial intelligence, communication, art, music, Model United Nations and club projects. These are practised, shown and discussed, not only examined.",
    link: { href: "/life-at-arise/clubs-and-skills", label: "Clubs and skills" },
  },
  {
    name: "Sports",
    tone: "yellow",
    photo: "karate-class-open-ground",
    text: "Physical education for everyone, with martial arts, gymnastics, yoga, chess and more. Cooperation, decisions and a healthy habit count as much as medals.",
    link: { href: "/life-at-arise/sports", label: "Sport at ARISE" },
  },
] as const;

/** How lessons are taught, from the youngest class to the oldest: each block stands taller than the last. */
const growth = [
  { classes: "Kindergarten", head: "Play leads", text: "Montessori methods: hands-on, self-directed, at each child's own pace." },
  { classes: "Grades 1 to 5", head: "Questions lead", text: "Enquiry-based lessons with learning kits. Children run their own parent meetings." },
  { classes: "Grades 6 to 10", head: "Subjects lead", text: "A specialist teacher for each subject, problem-solving, and assessment by self and classmates." },
  { classes: "Grades 11 and 12", head: "Goals lead", text: "A mentor, depth in chosen subjects, and preparation for college and entrance examinations." },
];

export default function ApproachPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "About ARISE", path: "/about" },
            { name: "Educational approach", path: "/about/educational-approach" },
          ]}
        />
      </div>

      <header className="wrap section-tight line-head">
        <h1 className="title-1">The 3S framework: Studies, Skills and Sports</h1>
        <p>
          Developed by the school&apos;s own educators, so that what students learn serves their life, their work, their family and
          themselves.
        </p>
      </header>

      <div className="spreads">
        {strands.map((strand, index) => (
          <Spread
            key={strand.name}
            as="article"
            photo={strand.photo}
            tone={strand.tone}
            side={index % 2 ? "left" : "right"}
            priority={index === 0}
          >
            <h2 className="title-1">{strand.name}</h2>
            <p className="mt-4">{strand.text}</p>
            <p className="mt-5">
              <Link href={strand.link.href} className="link-arrow">
                {strand.link.label}
              </Link>
            </p>
          </Spread>
        ))}
      </div>

      <section className="section wrap" aria-labelledby="grow-title">
        <h2 id="grow-title" className="title-2">
          Teaching grows up with the child
        </h2>
        <ol className="grow" {...reveal("stagger")}>
          {growth.map((stage, index) => (
            <li key={stage.classes} style={{ "--i": index } as CSSProperties}>
              <p className="grow-classes">{stage.classes}</p>
              <h3>{stage.head}</h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="on-mist beside" aria-labelledby="assessment-title">
        <div className="wrap beside-body">
          <Chairs />
          <div>
            <h2 id="assessment-title" className="title-2">
              To assess is to sit beside a child
            </h2>
            <p className="mt-4">
              The school takes the word back to its Latin root, <i lang="la">assidere</i>: to sit beside. The question is where a
              child is now, and what would help next.
            </p>
            <p className="mt-3">
              The answer comes from daily observation and feedback, periodic and terminal examinations, skills shown in arts, sports
              and values, and what students say about their own work.
            </p>
          </div>
        </div>
      </section>

      <VisitBand photo="silambam-class-under-trees" />
    </>
  );
}

/** Two classroom chairs, a teacher's and a child's, side by side on one floor. */
function Chairs() {
  return (
    <svg viewBox="0 0 460 330" className="chairs" aria-hidden="true" focusable="false">
      <path d="M40 0h26v330H40zM206 186h26v144h-26z" fill="var(--color-blue-deep)" />
      <path d="M52 10h22v118H52z" fill="var(--color-blue)" />
      <path d="M40 166h208v24H40z" fill="var(--color-blue)" />
      <path d="M296 150h18v180h-18zM406 250h18v80h-18z" fill="var(--color-yellow-shade)" />
      <path d="M304 156h16v70h-16z" fill="var(--color-yellow)" />
      <path d="M296 238h140v17H296z" fill="var(--color-yellow)" />
    </svg>
  );
}
