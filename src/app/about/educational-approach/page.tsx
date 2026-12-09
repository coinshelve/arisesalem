import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { picture } from "@/lib/media";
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
    photo: "chemistry-lab-pair-measuring",
    text: "The CBSE curriculum, taught through enquiry and practical work. Lesson plans are tied to larger ideas so that learning in one subject carries into another.",
    link: { href: "/academics", label: "Academic stages" },
  },
  {
    name: "Skills",
    photo: "computer-lab-headphones",
    text: "Coding and artificial intelligence, communication, art, music, Model United Nations and club projects. These are practised, shown and discussed, not only examined.",
    link: { href: "/life-at-arise/clubs-and-skills", label: "Clubs and skills" },
  },
  {
    name: "Sports",
    photo: "karate-class-open-ground",
    text: "Physical education for everyone, with martial arts, gymnastics, yoga, chess and more. The aim is cooperation, decision-making and a healthy habit as much as medals.",
    link: { href: "/life-at-arise/sports", label: "Sport at ARISE" },
  },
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

      <header className="wrap section-tight">
        <h1 className="title-1 max-w-4xl">The 3S framework: Studies, Skills and Sports</h1>
        <p className="lead mt-5">
          Developed by the school&apos;s own educators, it is meant to make students life relevant, industry relevant,
          family relevant and self-relevant.
        </p>
      </header>

      <section aria-label="The three strands" className="wrap pb-[var(--section)]">
        <div className="grid gap-16 lg:gap-24">
          {strands.map((strand, index) => (
            <article key={strand.name} className={index % 2 ? "row row-flip" : "row"}>
              <Photo
                image={picture(strand.photo)}
                sizes="(min-width: 52rem) 55vw, 100vw"
                className="ratio-3x2"
                priority={index === 0}
              />
              <div>
                <h2 className="title-2">{strand.name}</h2>
                <p className="mt-4">{strand.text}</p>
                <p className="mt-5">
                  <Link href={strand.link.href} className="link-arrow">
                    {strand.link.label}
                  </Link>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section on-white" aria-labelledby="stages-title">
        <div className="wrap columns">
          <h2 id="stages-title" className="title-2">
            Teaching changes as children grow
          </h2>
          <dl className="index-list">
            <div>
              <dt className="title-3 font-serif">Kindergarten</dt>
              <dd>Montessori methods: self-directed, hands-on and playful, following each child&apos;s pace.</dd>
            </div>
            <div>
              <dt className="title-3 font-serif">Grades 1 to 5</dt>
              <dd>Enquiry-based, concept-led lessons with learning kits and student-led parent meetings.</dd>
            </div>
            <div>
              <dt className="title-3 font-serif">Grades 6 to 10</dt>
              <dd>Specialist teachers, problem-solving and collaboration, with self and peer assessment.</dd>
            </div>
            <div>
              <dt className="title-3 font-serif">Grades 11 and 12</dt>
              <dd>Mentorship, subject depth and preparation for higher education and entrance examinations.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section wrap columns" aria-labelledby="assessment-title">
        <h2 id="assessment-title" className="title-2">
          Assessment means sitting beside a child
        </h2>
        <div className="prose">
          <p>
            The school takes the word from the Latin assidere, to sit beside. Assessment is a way to understand where a
            child is and what would help next.
          </p>
          <p>
            It combines continuous feedback, daily observation, periodic and terminal examinations, skill-based
            evaluation and the student&apos;s own reflection, and covers academics, arts, sports and values.
          </p>
        </div>
      </section>

      <VisitBand photo="silambam-class-under-trees" />
    </>
  );
}
