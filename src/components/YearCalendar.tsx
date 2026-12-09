"use client";

import { useSyncExternalStore } from "react";
import { yearKinds, yearNotes, type YearItemKind, type YearMonth as CalendarMonth } from "@/content/year";
import { newTabFor } from "@/lib/links";

const tagFor = Object.fromEntries(yearKinds.map((kind) => [kind.kind, kind.tag])) as Record<YearItemKind, string>;

/* The month in Salem. Checked again every hour, so a page left open rolls over. */
function subscribeToClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 60 * 60 * 1000);
  return () => window.clearInterval(timer);
}

function monthInSalem() {
  return new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "Asia/Kolkata" }).format(new Date());
}

function noMonth() {
  return null;
}

/** Which months a kind of date falls in, for the key. */
function monthsWith(kind: YearItemKind, months: CalendarMonth[]) {
  const names = months.filter((month) => month.items.some((item) => item.kind === kind)).map((month) => month.month);
  if (names.length > 6) return `${names.length} of the ${months.length} months`;
  return names.map((name) => name.slice(0, 3)).join(", ");
}

/**
 * The school year on one sheet, as a wall planner: all ten months at once, each date tagged by
 * kind in the logo colours, and this month marked. The key along the foot of the sheet says
 * when each kind of date falls; pointing at a kind picks out its dates across the year (CSS only). The month is worked out in
 * Salem's time zone once the page runs, so the copy built on the server marks no month.
 */
export function YearCalendar({ months, calendarHref }: { months: CalendarMonth[]; calendarHref: string }) {
  const today = useSyncExternalStore(subscribeToClock, monthInSalem, noMonth);

  return (
    <div className="year-calendar year-sheet">
      <div className="sheet">
        <ol className="sheet-months">
          {months.map((month) => {
            const now = month.month === today;
            return (
              <li
                key={month.month}
                className="sheet-month"
                data-now={now ? "" : undefined}
                aria-current={now ? "date" : undefined}
              >
                <h3 className="sheet-name">
                  {now && (
                    <span className="sheet-now">
                      This month<span className="sr-only">:</span>
                    </span>
                  )}
                  {month.month}
                </h3>
                <ul className="page-items">
                  {month.items.map((item) => (
                    <li key={item.text} data-kind={item.kind}>
                      <span className="page-tag">
                        {tagFor[item.kind]}
                        <span className="sr-only">:</span>
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>

        <div className="sheet-key">
          <h3 className="sheet-key-title" id="year-keys-title">
            When things happen
          </h3>
          <ul className="sheet-keys" aria-labelledby="year-keys-title">
            {yearKinds.map((kind) => (
              <li key={kind.kind} data-kind={kind.kind}>
                <span className="page-tag" aria-hidden="true">
                  {kind.tag}
                </span>
                <span className="key-label">{kind.label}</span>
                <span className="key-when">{monthsWith(kind.kind, months)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="calendar-notes">
        <ul>
          {yearNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <a href={calendarHref} className="link-arrow" {...newTabFor(calendarHref)}>
          The 2025–26 calendar in full (PDF)
          <span className="sr-only">, opens in a new tab</span>
        </a>
      </div>
    </div>
  );
}
