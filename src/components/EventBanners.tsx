import type { CSSProperties } from "react";
import { events } from "@/content/life";
import { monthName } from "@/content/year";
import { todayInIndia } from "@/lib/enquiry";
import { reveal } from "@/lib/motion";
import { calendarOn } from "@/lib/site";

/**
 * The school's events as banners on a line, the way they hang across the courtyard, each with the
 * month it falls in by the school calendar now on show. An event the calendar does not name hangs
 * without a month.
 */
export async function EventBanners() {
  const { year } = await calendarOn(todayInIndia());
  const days = year.months.flatMap((month) => month.days.map((day) => ({ month: month.month, what: day.what })));
  return (
    <ul className="banners" {...reveal("stagger")}>
      {events.map((event, index) => {
        const month = days.find((day) => day.what === (event.day ?? event.name))?.month;
        return (
          <li key={event.name} className="banner" style={{ "--i": index } as CSSProperties}>
            <div className="banner-cloth">
              <span className="banner-name">{event.name}</span>
              {event.for && <span>{event.for}</span>}
              {month && <span className="banner-month">{monthName(month)}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
