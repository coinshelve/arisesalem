import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DayWall } from "@/components/DayWall";
import { VisitBand } from "@/components/VisitBand";
import { YearCalendar } from "@/components/YearCalendar";
import { schoolDay } from "@/content/admissions";
import { yearLabel, type CalendarChoice, type YearKind } from "@/content/year";
import { todayInIndia } from "@/lib/enquiry";
import { pageMetadata } from "@/lib/seo";
import { calendarOn } from "@/lib/site";

export const metadata = pageMetadata({
  title: "School Day and Calendar",
  description:
    "A weekday at ARISE Salem hour by hour, from the first bell at 8.40 am, and the school year month by month: assessments, holidays, meetings and events.",
  path: "/school-day",
  social: "life",
});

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

export default async function SchoolDayPage() {
  const calendar = await calendarOn(todayInIndia());
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "School day and calendar", path: "/school-day" }]} />
      </div>

      <header className="wrap section-tight">
        <div className="line-head">
          <h1 className="title-1">School day and calendar</h1>
          <p>
            <a href="#calendar" className="link-arrow">
              The calendar, month by month
            </a>
          </p>
        </div>
        <dl className="clock-row">
          {schoolDay.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="section on-dark" aria-labelledby="day-title">
        <div className="wrap">
          <div className="line-head">
            <h2 id="day-title" className="title-2">
              A school day, hour by hour
            </h2>
          </div>
          <DayWall />
        </div>
      </section>

      <section className="section on-yellow year-section" id="calendar" aria-labelledby="year-title">
        <div className="wrap">
          <div className="head-split">
            <h2 id="year-title" className="title-2">
              The school year, month by month
            </h2>
            <p>{calendarLead(calendar)}</p>
          </div>
          <YearCalendar choice={calendar} />
        </div>
      </section>

      <VisitBand photo="courtyard-morning-stretch" />
    </>
  );
}
