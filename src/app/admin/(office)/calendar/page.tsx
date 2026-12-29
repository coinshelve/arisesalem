import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "../../_parts/bits";
import { schoolYears } from "@/content/calendars";
import { yearLabel } from "@/content/year";
import { requireAdmin } from "@/lib/admin-auth";
import { runningYear } from "@/lib/attention";
import { todayInIndia } from "@/lib/enquiry";
import { calendarOn, freshCalendars } from "@/lib/site";

export const metadata: Metadata = { title: "Calendar" };

type Line = { startYear: number; tone: "live" | "later" | "draft" | "missing"; state: string; dates: number; waiting: number; action: string };

/** Every school year's calendar, from next year's back, and how each one stands. */
export default async function CalendarDeskPage() {
  await requireAdmin("/admin/calendar");
  const today = todayInIndia();
  const running = runningYear(today);
  const [stored, showing] = await Promise.all([freshCalendars(), calendarOn(today)]);
  const shown = showing.year.startYear;
  const years = [...new Set([running + 1, running, ...stored.map((year) => year.startYear), ...schoolYears.map((year) => year.startYear)])].sort((a, b) => b - a);

  const lines = years.map((startYear): Line => {
    const typed = stored.find((year) => year.startYear === startYear);
    const year = typed ?? schoolYears.find((entry) => entry.startYear === startYear);
    const dates = year?.months.reduce((total, month) => total + month.days.length, 0) ?? 0;
    const waiting = typed?.waiting.length ?? 0;
    const line = { startYear, dates, waiting };
    if (!year) {
      return startYear === running
        ? { ...line, tone: "missing", state: `Not in yet. Parents see the ${yearLabel(shown)} calendar, with a line saying it is the latest one published.`, action: "Fill it in" }
        : { ...line, tone: "missing", state: `Not in yet. Wanted by 1 June ${startYear}.`, action: "Fill it in" };
    }
    if (typed && !typed.published) return { ...line, tone: "draft", state: "Draft. Only the office sees it.", action: "Go on with it" };
    if (startYear === shown) return { ...line, tone: "live", state: startYear < running ? `On the website, until ${yearLabel(running)} is in.` : "On the website now.", action: "Open" };
    if (startYear > running) return { ...line, tone: "later", state: `Ready. It takes over by itself on 1 June ${startYear}.`, action: "Open" };
    return { ...line, tone: "draft", state: "Over.", action: "Open" };
  });

  return (
    <>
      <PageHead title="School calendar" line="Holidays, exams, meetings and events. Each school year takes over by itself on 1 June, and a holiday also tells parents the office is closed that day.">
        <a href="/school-day#calendar" className="btn btn-line" target="_blank" rel="noopener">
          See it on the website<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </PageHead>
      <ul className="cal-years">
        {lines.map((line) => (
          <li key={line.startYear} className="cal-year" data-tone={line.tone}>
            <h2>
              <Link href={`/admin/calendar/${line.startYear}`}>{yearLabel(line.startYear)}</Link>
            </h2>
            <div>
              <p className="cal-year-state">{line.state}</p>
              {line.dates + line.waiting > 0 && (
                <p>
                  {line.dates} {line.dates === 1 ? "entry" : "entries"}
                  {line.waiting > 0 && `, and ${line.waiting} still without a date`}
                </p>
              )}
            </div>
            <span className="cal-year-go" aria-hidden="true">
              {line.action}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
