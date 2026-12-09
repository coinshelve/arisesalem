import Link from "next/link";
import { ClassFinder } from "@/components/ClassFinder";
import { DayStory, type StoryMoment } from "@/components/DayStory";
import { AdmissionPath } from "@/components/home/AdmissionPath";
import { CampusPlaces, type Place } from "@/components/home/CampusPlaces";
import { Evidence } from "@/components/home/Evidence";
import { FilmStrip } from "@/components/home/FilmStrip";
import { NowAtArise } from "@/components/home/NowAtArise";
import { SchoolCube, type BookPage } from "@/components/home/SchoolCube";
import { SchoolMap } from "@/components/home/SchoolMap";
import { StageRow, type StagePanel } from "@/components/home/StageRow";
import { StrandRows, type Strand } from "@/components/home/StrandRows";
import { Voices, type VoiceView } from "@/components/home/Voices";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { Words } from "@/components/Words";
import { YearCalendar } from "@/components/YearCalendar";
import { stages, type StageSlug } from "@/content/academics";
import { classTenResults } from "@/content/disclosure";
import { school } from "@/content/school";
import { dayMoments } from "@/content/schoolDay";
import { parentVoices, voiceParts } from "@/content/voices";
import { calendarFor } from "@/content/calendars";
import { yearLabel, type CalendarChoice, type YearKind } from "@/content/year";
import { admissionYear } from "@/lib/classes";
import { todayInIndia } from "@/lib/enquiry";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
import { absolute, pageMetadata, schoolId, websiteId } from "@/lib/seo";

const title = "ARISE International School of Excellence | CBSE School in Salem";
const description =
  "A CBSE school in Salem for Pre KG to Grade 12, built on Studies, Skills and Sports: classes by age, the school day and year, board results and visits.";

export const metadata = pageMetadata({ title, description, path: "/", absoluteTitle: true });

/** Rebuilt once a day, so the calendar moves to the new school year on 1 June without anyone deploying. */
export const revalidate = 86400;

const numberWords = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const countOf = (choice: CalendarChoice, kind: YearKind) =>
  choice.year.months.reduce((total, month) => total + month.days.filter((day) => day.kind === kind).length, 0);
const inWords = (count: number) => numberWords[count] ?? String(count);

/** The sentence above the calendar, counted from the days themselves so it is right for every year. */
function calendarLead(choice: CalendarChoice) {
  const exams = countOf(choice, "exam");
  const meetings = countOf(choice, "meeting");
  const noun = (count: number, one: string, many: string) => `${inWords(count)} ${count === 1 ? one : many}`;
  const head = `The ${yearLabel(choice.year.startYear)} calendar${choice.state === "current" ? "" : ", as the school has published it,"}`;
  return `${head} day by day: ${noun(exams, "assessment window", "assessment windows")}, ${noun(meetings, "parent–teacher meeting", "parent–teacher meetings")}, the holidays and every celebration in between. The school confirms the dates for each new year.`;
}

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

const stageDetails: Record<StageSlug, { entry: string; facts: string[]; photo: string }> = {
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
  },
  "senior-secondary": {
    entry: "Entrance test, subject to seats",
    facts: ["Science, commerce and humanities groups", "NEET and JEE coaching", "Special classes from 3.30 to 5.10 pm"],
    photo: "physics-lab-circuit",
  },
};

const stagePanels: StagePanel[] = stages.map((stage) => ({
  slug: stage.slug,
  name: stage.name,
  grades: stage.grades,
  entry: stageDetails[stage.slug].entry,
  facts: stageDetails[stage.slug].facts,
  image: picture(stageDetails[stage.slug].photo),
}));

const moments: StoryMoment[] = dayMoments.map(({ photo, ...moment }) => ({
  ...moment,
  image: photo ? picture(photo) : undefined,
}));

/** Parent comments split into plain words and themed phrases, ready for the client component. */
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

export default function HomePage() {
  const calendar = calendarFor(todayInIndia());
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
              <Words text="three" offset={2} />
            </span>{" "}
            <span className="title-line">
              <Words text="dimensions." offset={3} />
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
            <a href="#find-class" className="btn btn-primary">
              Find your child&apos;s class
            </a>
            <Link href="/admissions/schedule-visit" className="btn btn-line">
              Schedule a visit
            </Link>
          </div>
        </div>
        <SchoolCube pages={bookPages} affiliation={school.affiliationNumber} />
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
          <div className="finder-band" id="find-class">
            <ClassFinder startYear={admissionYear(todayInIndia())} />
          </div>
        </div>
      </section>

      <section className="section on-dark day-section" id="school-day" aria-labelledby="day-title">
        <div className="wrap">
          <div className="head-split day-head">
            <div>
              <h2 id="day-title" className="title-1" {...reveal("words")}>
                <Words text="A school day, hour by hour" />
              </h2>
              <p className="lead" {...reveal("rise")}>
                A weekday at ARISE, from the first bell at 8.40 am.
              </p>
            </div>
            <NowAtArise />
          </div>
          <DayStory moments={moments} />
        </div>
      </section>

      <section className="section on-white" aria-labelledby="strands-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="strands-title" className="title-1" {...reveal("words")}>
              <Words text="Three parts to every week" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              The school plans learning around Studies, Skills and Sports. Its aim, in its own words, is for students to be life
              relevant, industry relevant, family relevant and self-relevant.
            </p>
          </div>
          <StrandRows strands={strands} />
        </div>
      </section>

      <section className="section on-yellow year-section" aria-labelledby="year-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="year-title" className="title-1" {...reveal("words")}>
              <Words text="The school year, month by month" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              {calendarLead(calendar)}
            </p>
          </div>
          <YearCalendar choice={calendar} />
        </div>
      </section>

      <section className="section on-white" aria-labelledby="evidence-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="evidence-title" className="title-1" {...reveal("words")}>
              <Words text="CBSE affiliation and board results" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              As filed in the school&apos;s CBSE mandatory public disclosure.
            </p>
          </div>
          <Evidence />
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
          <CampusPlaces places={places}>
            <Link href="/campus" className="link-arrow">
              The campus in full
            </Link>
          </CampusPlaces>
          <p className="places-more mt-8">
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
              Four parents’ comments, as the school published them, with the themes they share marked in each.
            </p>
          </div>
          <Voices voices={voices} />
        </div>
      </section>

      <section className="section on-white" aria-labelledby="story-title">
        <div className="wrap story">
          <div className="story-photos">
            <Photo image={picture("campus-building-and-play-area")} sizes="(min-width: 64rem) 34vw, 90vw" className="ratio-4x3" />
            <Photo image={picture("ace-staff-on-stage")} sizes="(min-width: 64rem) 26vw, 66vw" className="ratio-3x2" />
          </div>
          <div className="story-text">
            <h2 id="story-title" className="title-1" {...reveal("words")}>
              <Words text="From A.R. Matriculation School to ARISE" />
            </h2>
            <div className="prose mt-6" {...reveal("rise")}>
              <p>
                A. Abdul Azeem and A. Raziya Begum started the school with the aim of educating ordinary families, and the A.R.
                Educational Trust ran it as A.R. Matriculation School.
              </p>
              <p>
                After more than three and a half decades, it took its present name, ARISE International School of Excellence, in
                2023.
              </p>
            </div>
            <p className="mt-7">
              <Link href="/about" className="link-arrow">
                About the school
              </Link>
            </p>
          </div>
        </div>
      </section>

      <SchoolMap />

      <AdmissionPath />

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
