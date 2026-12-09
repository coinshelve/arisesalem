import type { CSSProperties } from "react";
import { yearKinds, yearLabel, type CalendarChoice, type YearDay } from "@/content/year";
import { encodeFile } from "@/content/disclosure";
import { newTabFor } from "@/lib/links";
import { reveal } from "@/lib/motion";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

function nameOf(month: string) {
  const [year, number] = month.split("-").map(Number);
  return { name: monthName.format(new Date(Date.UTC(year, number - 1, 1))), year };
}

const dayOf = (iso: string) => Number(iso.slice(8, 10));

/** The date block beside each day, coloured by kind: one day, a span of days, or a week of the month. */
function DateChip({ day }: { day: YearDay }) {
  if (day.week) {
    return (
      <span className="day-chip chip-week">
        <span className="chip-small">Week </span>
        <span>{day.week}</span>
      </span>
    );
  }
  return (
    <span className="day-chip">
      <time dateTime={day.on}>{dayOf(day.on)}</time>
      {day.until && (
        <>
          <span aria-hidden="true">–</span>
          <span className="sr-only"> to </span>
          <time dateTime={day.until}>{dayOf(day.until)}</time>
        </>
      )}
    </span>
  );
}

/**
 * The school year as ten calendar leaves, June to March, every dated day on its leaf with a
 * block in the colour of its kind. Holidays also say so in words, since a festival's name does
 * not say whether school is closed. Each leaf's cover lifts away as it comes into view (CSS);
 * without motion the leaves are simply there.
 */
export function YearCalendar({ choice }: { choice: CalendarChoice }) {
  const { year, state, others } = choice;
  const label = yearLabel(year.startYear);
  const calendarHref = encodeFile(year.pdf);
  return (
    <div className="year-board">
      {state !== "current" && (
        <p className="year-status">
          {state === "ended"
            ? `The latest calendar the school has published is ${label}. The ${yearLabel(year.startYear + 1)} calendar will appear here once the school publishes it.`
            : `The ${label} school year has not begun yet.`}
        </p>
      )}
      <ul className="year-key" aria-label="Key to the calendar">
        {yearKinds.map((kind) => (
          <li key={kind.kind} data-kind={kind.kind}>
            <span className="day-chip key-chip" aria-hidden="true" />
            {kind.label}
          </li>
        ))}
      </ul>

      <ol className="year-leaves">
        {year.months.map((month, index) => {
          const { name, year } = nameOf(month.month);
          return (
            <li key={month.month} className="year-leaf" style={{ "--i": index } as CSSProperties} {...reveal("leaf")}>
              <h3 className="leaf-head">
                <span className="leaf-month">{name}</span> <span className="leaf-year">{year}</span>
              </h3>
              <ol className="leaf-days">
                {month.days.map((day) => (
                  <li key={`${day.on}-${day.what}`} className="year-day" data-kind={day.kind}>
                    <DateChip day={day} />
                    <span className="day-what">
                      {day.what}
                      {day.kind === "holiday" && !/holiday/i.test(day.what) && <span className="day-kind"> holiday</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ol>

      <div className="calendar-notes">
        <ul>
          {year.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <div className="calendar-links">
          <a href={calendarHref} className="link-arrow" {...newTabFor(calendarHref)}>
            The {label} calendar in full (PDF)
            <span className="sr-only">, opens in a new tab</span>
          </a>
          {others.map((other) => {
            const href = encodeFile(other.pdf);
            return (
              <a key={other.startYear} href={href} className="link-arrow" {...newTabFor(href)}>
                The {yearLabel(other.startYear)} calendar (PDF)
                <span className="sr-only">, opens in a new tab</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
