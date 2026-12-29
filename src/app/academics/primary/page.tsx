import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { StageActions } from "@/components/StageActions";
import { StageNav } from "@/components/StageNav";
import { SubjectList } from "@/components/SubjectList";
import { VisitBand } from "@/components/VisitBand";
import { stageBySlug } from "@/content/academics";
import { activitiesByStage } from "@/content/life";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Primary School, Grades 1 to 5",
  description:
    "Primary school at ARISE Salem: the CBSE-based LEAD curriculum, enquiry-led lessons, student-led parent meetings, physical education and activities for Grades 1 to 5.",
  path: "/academics/primary",
  social: "academics",
});

const stage = stageBySlug.primary;

export default function PrimaryPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Academics", path: "/academics" },
            { name: "Primary School", path: "/academics/primary" },
          ]}
        />
      </div>

      {/* Energetic: a wide photograph with the title cut into its lower edge. */}
      <header className="wrap pt-6">
        <Photo image={picture("science-expo-models")} sizes="(min-width: 74rem) 82rem, 100vw" className="aspect-[4/3] md:aspect-[21/9]" priority />
        <div className="overlap-panel">
          <p className="fact">{stage.grades}</p>
          <h1 className="title-1 mt-2">Primary School</h1>
          <p className="lead mt-4">
            Strong literacy and numeracy, plenty of questions, and room for the arts, computers and movement every week.
          </p>
          <StageActions className="mt-6" />
        </div>
      </header>

      <section className="section wrap columns" aria-labelledby="lessons-title">
        <h2 id="lessons-title" className="title-2">
          Lessons that start from a question
        </h2>
        <div className="prose">
          <p>
            Grades 1 to 5 follow the LEAD curriculum, which is based on the CBSE syllabus. Lesson plans are built around
            larger ideas, so that a topic in one subject connects with work in another.
          </p>
          <p>
            Classrooms use learning kits and interactive teaching aids. The aim is clear concepts that children can
            apply, alongside values, empathy and confidence.
          </p>
        </div>
      </section>

      <section className="section on-white" aria-labelledby="meetings-title">
        <div className="wrap row">
          <figure>
            <Photo image={picture("primary-students-with-books")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
          </figure>
          <div>
            <h2 id="meetings-title" className="title-2">
              Children lead the parent meeting
            </h2>
            <div className="prose mt-5">
              <p>
                In student-led parent and tutor meetings, your child runs the conversation: what they find difficult,
                what they do well and what they are proud of.
              </p>
              <p>
                The school describes assessment as &ldquo;sitting beside&rdquo; a child, from the Latin assidere, to
                understand where they are and what comes next.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap row row-flip" aria-labelledby="pe-title">
        <figure>
          <Photo image={picture("gymnastics-human-pyramid")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
        </figure>
        <div>
          <h2 id="pe-title" className="title-2">
            Learning about movement, and through it
          </h2>
          <p className="mt-5">
            Physical education covers traditional games, movement composition, team games, individual pursuits and
            health-related fitness, with the emphasis on everyone taking part.
          </p>
          <dl className="index-list mt-6">
            {activitiesByStage
              .filter((row) => row.classes.startsWith("Grades"))
              .map((row) => (
                <div key={row.classes}>
                  <dt className="font-bold">{row.classes}</dt>
                  <dd>{row.activities}</dd>
                </div>
              ))}
          </dl>
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="subjects-title">
        <div className="wrap columns">
          <h2 id="subjects-title" className="title-2">
            What is taught
          </h2>
          <SubjectList subjects={stage.subjects} />
        </div>
      </section>

      <StageNav current="primary" />
      <VisitBand photo="science-expo-stall" />
    </>
  );
}
