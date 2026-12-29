import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DayStory, type StoryMoment } from "@/components/DayStory";
import { VisitBand } from "@/components/VisitBand";
import { Words } from "@/components/Words";
import { YearCalendar } from "@/components/YearCalendar";
import { schoolDay } from "@/content/admissions";
import { calendarFor } from "@/content/calendars";
import { dayMoments } from "@/content/schoolDay";
import { yearLabel, type CalendarChoice, type YearKind } from "@/content/year";
import { todayInIndia } from "@/lib/enquiry";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "School Day and Calendar",
  description:
    "A weekday at ARISE Salem hour by hour, from the first bell at 8.40 am, and the school year month by month: assessments, holidays, meetings and events.",
  path: "/school-day",
  social: "life",
});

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

const moments: StoryMoment[] = dayMoments.map(({ photo, ...moment }) => ({
  ...moment,
  image: photo ? picture(photo) : undefined,
}));

export default function SchoolDayPage() {
  const calendar = calendarFor(todayInIndia());
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "School day and calendar", path: "/school-day" }]} />
      </div>

      <header className="wrap section-tight">
        <h1 className="title-1">School day and calendar</h1>
        <dl className="day-times day-times-wide">
          {schoolDay.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6">
          <a href="#calendar" className="link-arrow">
            The calendar, month by month
          </a>
        </p>
      </header>

      <section className="section on-dark day-section" aria-labelledby="day-title">
        <div className="wrap">
          <div className="head-stack">
            <h2 id="day-title" className="title-1" {...reveal("words")}>
              <Words text="A school day, hour by hour" />
            </h2>
            <p className="lead" {...reveal("rise")}>
              A weekday at ARISE, from the first bell at 8.40 am.
            </p>
          </div>
          <DayStory moments={moments} />
        </div>
      </section>

      <section className="section on-yellow year-section" id="calendar" aria-labelledby="year-title">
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

      <VisitBand photo="courtyard-morning-stretch" />
    </>
  );
}
