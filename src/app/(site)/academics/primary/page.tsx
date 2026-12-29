import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { Spread } from "@/components/Spread";
import { StageActions } from "@/components/StageActions";
import { StageNav } from "@/components/StageNav";
import { pilesOf, SubjectShelf } from "@/components/SubjectShelf";
import { VisitBand } from "@/components/VisitBand";
import { stageBySlug } from "@/content/academics";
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
      <div className="wrap pt-6 pb-5">
        <Breadcrumbs
          trail={[
            { name: "Academics", path: "/academics" },
            { name: "Primary School", path: "/academics/primary" },
          ]}
        />
      </div>

      {/* Energetic: a wide photograph with the title standing across its lower edge. */}
      <header className="wrap stand">
        <Photo image={picture("science-expo-models")} sizes="(min-width: 74rem) 82rem, 100vw" className="stand-photo" priority />
        <div className="stand-slab on-dark" data-tone="green">
          <div>
            <p className="fact">{stage.grades}</p>
            <h1 className="title-1">Primary School</h1>
          </div>
          <div>
            <p>Strong reading and numbers, plenty of questions, and room for the arts, computers and movement every week.</p>
            <StageActions className="mt-5" />
          </div>
        </div>
      </header>

      <div className="spreads section">
        <Spread photo="primary-students-with-books" tone="yellow" labelledBy="meetings-title">
          <h2 id="meetings-title" className="title-2">
            Your child runs the parent meeting
          </h2>
          <p className="mt-4">
            In student-led meetings with you and the tutor, it is the child who says what they do well, what they find difficult and
            what they are proud of.
          </p>
        </Spread>
        <Spread photo="science-expo-stall" side="left" tone="blue" labelledBy="lessons-title">
          <h2 id="lessons-title" className="title-2">
            Every lesson starts from a question
          </h2>
          <p className="mt-4">
            Grades 1 to 5 follow the LEAD curriculum, based on the CBSE syllabus. Lessons are built around larger ideas, with
            learning kits to handle, so what is found out in one subject is used in the next.
          </p>
        </Spread>
      </div>

      <section className="shelf-section" aria-labelledby="subjects-title">
        <SubjectShelf piles={pilesOf(stage.shelves)}>
          <h2 id="subjects-title" className="title-1">
            What is taught
          </h2>
          <p>Physical education is for everyone: team games, traditional games, movement and fitness.</p>
        </SubjectShelf>
      </section>

      <StageNav current="primary" />
      <VisitBand photo="gymnastics-human-pyramid" />
    </>
  );
}
