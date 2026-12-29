import Link from "next/link";
import { AdmissionDoors } from "@/components/admissions/AdmissionDoors";
import { AdmissionPath } from "@/components/admissions/AdmissionPath";
import { AdmissionsBanner, AdmissionStats } from "@/components/admissions/AdmissionsBanner";
import { CampusPlaces, type Place } from "@/components/home/CampusPlaces";
import { FilmStrip } from "@/components/home/FilmStrip";
import { NowAtArise } from "@/components/home/NowAtArise";
import { SchoolCube, type BookPage } from "@/components/home/SchoolCube";
import { SchoolMap } from "@/components/home/SchoolMap";
import { StageRow, type StagePanel } from "@/components/home/StageRow";
import { StrandRows, type Strand } from "@/components/home/StrandRows";
import { Voices, type VoiceView } from "@/components/home/Voices";
import { JsonLd } from "@/components/JsonLd";
import { Words } from "@/components/Words";
import { stages, type StageSlug } from "@/content/academics";
import { classTenResults } from "@/content/disclosure";
import { schoolDay } from "@/content/admissions";
import { school } from "@/content/school";
import { parentVoices, voiceParts } from "@/content/voices";
import { campaignView } from "@/lib/campaign";
import { loadCampaign } from "@/lib/campaign-store";
import { admissionYear } from "@/lib/classes";
import { todayInIndia } from "@/lib/enquiry";
import { picture } from "@/lib/media";
import { admissionMessage } from "@/lib/messages";
import { reveal } from "@/lib/motion";
import { absolute, pageMetadata, schoolId, websiteId } from "@/lib/seo";

const title = "ARISE International School of Excellence | CBSE School in Salem";
const description =
  "A CBSE school in Salem for Pre KG to Grade 12, built on Studies, Skills and Sports: the classes, the school day, the campus, admissions and visits.";

export const metadata = pageMetadata({ title, description, path: "/", absoluteTitle: true });

/** Rebuilt once a day, so the year in the admissions banner moves on without anyone deploying. */
export const revalidate = 86400;

const [latestTen] = classTenResults;

/** The book inside the opening cube, in reading order: one spread each for Studies, Skills and Sports. */
/** Six spreads in reading order, two each for Studies, Skills and Sports. */
const bookPages: BookPage[] = [
  { image: picture("early-years-teacher-and-children"), caption: "Early years", tone: "blue" },
  { image: picture("physics-lab-circuit"), caption: "Physics lab", tone: "blue" },
  { image: picture("chemistry-lab-two-students"), caption: "Chemistry lab", tone: "blue" },
  { image: picture("computer-lab-headphones"), caption: "Computer lab", tone: "blue" },
  { image: picture("science-expo-stall"), caption: "Science expo", tone: "green" },
  { image: picture("model-united-nations-delegation"), caption: "Model UN", tone: "green" },
  { image: picture("chess-considering-a-move"), caption: "Chess", tone: "green" },
  { image: picture("ace-dance-ensemble"), caption: "Dance", tone: "green" },
  { image: picture("sports-torch-handover"), caption: "Sports day", tone: "yellow" },
  { image: picture("silambam-class-under-trees"), caption: "Silambam", tone: "yellow" },
  { image: picture("karate-front-kick"), caption: "Karate", tone: "yellow" },
  { image: picture("gymnastics-human-pyramid"), caption: "Gymnastics", tone: "yellow" },
];

/** focus: what to keep in the picture where the photograph is cut tall and narrow, on wide screens. */
const stageDetails: Record<StageSlug, { entry: string; facts: string[]; photo: string; focus?: string }> = {
  "early-years": {
    entry: "LKG: 4 years or older on or before 31 May",
    facts: ["Montessori methods in the Children's Hut", "No written test for LKG", "Home time at 3.15 pm"],
    photo: "early-years-teacher-and-children",
  },
  primary: {
    entry: "Grade 1: 6 years or older on or before 31 May",
    facts: ["The CBSE-based LEAD curriculum", "Swimming and yoga on the timetable", "Computer science from Grade 1"],
    photo: "primary-students-with-books",
  },
  secondary: {
    entry: "Entrance test, subject to seats",
    facts: [
      "NCERT textbooks and a specialist teacher for each subject",
      "Artificial Intelligence and financial literacy",
      `Class 10: ${latestTen.passed} of ${latestTen.registered} passed in ${latestTen.year}`,
    ],
    photo: "biology-lab-microscope-pair",
    focus: "88% 50%",
  },
  "senior-secondary": {
    entry: "Entrance test, subject to seats",
    facts: ["Science, commerce and humanities groups", "NEET and JEE coaching", "Special classes from 3.30 to 5.10 pm"],
    photo: "physics-lab-circuit",
  },
};

const stagePanels: StagePanel[] = stages.map(({ slug, name, grades }) => {
  const { photo, focus, ...details } = stageDetails[slug];
  const image = picture(photo);
  return { slug, name, grades, ...details, image: { ...image, focus: focus ?? image.focus } };
});

/** Parent comments split into plain words and the phrases the page underlines. */
const voices: VoiceView[] = parentVoices.map((voice) => ({ name: voice.name, parts: voiceParts(voice) }));

const strands: Strand[] = [
  {
    key: "studies",
    name: "Studies",
    hint: "CBSE from Pre KG to Grade 12",
    tone: "blue",
    photos: [
      { image: picture("chemistry-lab-two-students"), caption: "Chemistry lab" },
      { image: picture("maths-charts-class"), caption: "Maths" },
      { image: picture("early-years-linking-cubes"), caption: "Kindergarten" },
    ],
    text: [
      "Kindergarten uses Montessori methods, Grades 1 to 5 follow the CBSE-based LEAD curriculum, and Grades 6 to 12 use NCERT textbooks.",
      "Six laboratories, including computer labs, give lessons something to test.",
    ],
    href: "/academics",
    link: "The academic stages",
  },
  {
    key: "skills",
    name: "Skills",
    hint: "Coding, art, music, debate and clubs",
    tone: "green",
    photos: [
      { image: picture("science-expo-models"), caption: "Science expo" },
      { image: picture("computer-lab-teacher-guiding"), caption: "Coding" },
      { image: picture("band-on-the-ground"), caption: "School band" },
    ],
    text: [
      "Coding, art and craft, music and the school band, Model United Nations and science expo projects sit alongside lessons.",
      "Clubs include literary, mathematics, eco, scientist, startup and entrepreneur groups.",
    ],
    href: "/life-at-arise/clubs-and-skills",
    link: "Clubs and skills",
  },
  {
    key: "sports",
    name: "Sports",
    hint: "Martial arts, yoga, chess and athletics",
    tone: "yellow",
    photos: [
      { image: picture("karate-front-kick"), caption: "Karate" },
      { image: picture("gymnastics-bridge"), caption: "Gymnastics" },
      { image: picture("chess-class-pairs"), caption: "Chess" },
    ],
    text: [
      "Karate, taekwondo, silambam, gymnastics, yoga, chess and athletics. Students in Grades 3 to 8 can also take up archery and horse riding.",
      "At the 2025–26 Salem Sahodaya taekwondo meet, ARISE students won 8 gold, 1 silver and 3 bronze medals.",
    ],
    href: "/life-at-arise/sports",
    link: "Sport at ARISE",
  },
];

const places: Place[] = [
  {
    key: "laboratories",
    name: "Science laboratories",
    text: "Six laboratories, including computer labs, for practical work.",
    image: picture("campus-science-laboratory"),
  },
  {
    key: "classrooms",
    name: "Classrooms",
    text: "28 classrooms with smart boards and digital tools.",
    image: picture("campus-classroom"),
  },
  {
    key: "play",
    name: "Play areas",
    text: "Play equipment beside the courtyard, where the youngest classes also stretch and exercise.",
    image: picture("courtyard-morning-stretch"),
  },
  {
    key: "ground",
    name: "Sports ground",
    text: "Open ground for karate, silambam, band practice and games.",
    image: picture("karate-class-open-ground"),
  },
  {
    key: "activity",
    name: "Activity hall",
    text: "Indoor space for yoga, chess and quieter activities.",
    image: picture("yoga-hall-instructor"),
  },
];

const filmRows = [
  [
    "expo-green-ball-drill",
    "chess-considering-a-move",
    "band-on-the-ground",
    "gymnastics-human-pyramid",
    "silambam-practice-ground",
    "ace-band-in-uniform",
    "expo-high-kick",
  ],
  [
    "model-united-nations-delegation",
    "karate-pair-kick",
    "early-years-number-wall",
    "expo-hoop-dance",
    "medals-young-winners",
    "stage-folk-dance",
    "expo-flame-lighting",
  ],
];

export default async function HomePage() {
  const today = todayInIndia();
  const start = admissionYear(today);
  const { open } = campaignView((await loadCampaign()).campaign, today);
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="hero-school">
            <span className="hero-bars" aria-hidden="true" />A CBSE school in {school.city}, Pre&nbsp;KG to Grade&nbsp;12
          </p>
          {/* Set in three fixed lines, so the heading keeps its shape whichever font is showing: a web
              font arriving late can then only nudge letters, not re-wrap the lines and move them. */}
          <h1 id="home-title" className="display-xl hero-title" {...reveal("words")}>
            <span className="title-line title-lead">
              <Words text="Learning in" />
            </span>{" "}
            <span className="title-line title-key">
              <Words text="Three" offset={2} />
            </span>{" "}
            <span className="title-line">
              <Words text="Dimensions." offset={3} />
            </span>
          </h1>
          <p className="hero-line" data-cube-words>
            <span data-cube-page="0" data-tone="blue">
              Studies
            </span>
            ,{" "}
            <span data-cube-page="2" data-tone="green">
              Skills
            </span>{" "}
            and{" "}
            <span data-cube-page="4" data-tone="yellow">
              Sports
            </span>
            , planned into every week.
          </p>
          <div className="actions">
            <Link href="/admissions/enquiry" className="btn btn-primary">
              Send an enquiry
            </Link>
            <Link href="/admissions/schedule-visit" className="btn btn-line">
              Schedule a visit
            </Link>
          </div>
        </div>
        <SchoolCube pages={bookPages} affiliation={school.affiliationNumber} />
      </section>

      <section className="on-dark home-admissions" aria-labelledby="open-title">
        <AdmissionsBanner id="open-title" as="h2" start={start} open={open} />
        <div className="wrap adm-hero-body">
          <AdmissionStats />
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="stages-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="stages-title" className="title-1" {...reveal("words")}>
              <Words text="Where would your child start?" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              Four stages, from the Children&apos;s Hut to the board years, with the age to start, what is taught and how the day
              ends.
            </p>
          </div>
          <StageRow stages={stagePanels} />
        </div>
      </section>

      <section className="section on-white" aria-labelledby="strands-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="strands-title" className="title-1" {...reveal("words")}>
              <Words text="Three parts to every week" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              Every child&apos;s week has time for lessons, for skills and for sport.
            </p>
          </div>
          <StrandRows strands={strands} />
        </div>
      </section>

      <section className="section on-yellow" aria-labelledby="day-title">
        <div className="wrap day-brief">
          <div>
            <h2 id="day-title" className="title-1" {...reveal("words")}>
              <Words text="The school day" />
            </h2>
            <dl className="day-times">
              {schoolDay.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6">
              <Link href="/school-day" className="link-arrow">
                School day and calendar
              </Link>
            </p>
          </div>
          <NowAtArise />
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="campus-title">
        <div className="wrap">
          <div className="head-stack">
            <h2 id="campus-title" className="title-1" {...reveal("words")}>
              <Words text="Rooms, laboratories and open ground" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              The campus covers 8,900 square metres at the foot of Perumal Malai, in Kuranguchavadi.
            </p>
          </div>
          <CampusPlaces places={places} />
          <p className="mt-10">
            <Link href="/campus" className="link-arrow">
              The campus in full
            </Link>
          </p>
        </div>
      </section>

      <section className="section on-white film-section" aria-labelledby="life-title">
        <div className="wrap head-split">
          <h2 id="life-title" className="title-1" {...reveal("words")}>
            <Words text="Outside the textbook" />
          </h2>
          <div {...reveal("rise")}>
            <p className="lead">
              Sports days, the band, dance on the ACE stage, science expos, chess and silambam. Every photograph on this site was
              taken at ARISE.
            </p>
            <ul className="film-links">
              <li>
                <Link href="/life-at-arise" className="link-arrow">
                  Life at ARISE
                </Link>
              </li>
              <li>
                <Link href="/life-at-arise/clubs-and-skills" className="link-arrow">
                  Clubs and skills
                </Link>
              </li>
              <li>
                <Link href="/life-at-arise/sports" className="link-arrow">
                  Sport
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="link-arrow">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <FilmStrip rows={filmRows} />
      </section>

      <section className="section on-dark voices-section" aria-labelledby="voices-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="voices-title" className="title-1" {...reveal("words")}>
              <Words text="In parents’ own words" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              Four parents’ comments, as the school published them.
            </p>
          </div>
          <Voices voices={voices} />
        </div>
      </section>

      <SchoolMap />

      <AdmissionPath>
        <AdmissionDoors message={admissionMessage(start)} place="home" />
      </AdmissionPath>

      <JsonLd
        data={{
          "@type": "WebPage",
          "@id": `${absolute("/")}#webpage`,
          url: absolute("/"),
          name: title,
          description,
          isPartOf: { "@id": websiteId },
          about: { "@id": schoolId },
          inLanguage: "en-IN",
        }}
      />
    </>
  );
}
