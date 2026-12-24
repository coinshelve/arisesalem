"use client";

import { daysBetween, daysLeftText, dayParts } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";
import { useHydrated } from "@/lib/useHydrated";

/**
 * A leaf from a desk calendar at the opening of the Admissions page: the day that matters next
 * and how far off it is. On a phone it sits under the heading; from desktop width it hangs on
 * the corner of the photograph (see "admissions: the opening" in globals.css).
 *
 * With a last date set in the admin panel it shows that day and counts the days to it. With
 * none, it shows the month school starts and counts the weeks. The page is built ahead of time,
 * so the count it was built with (`today`) is replaced by the visitor's own date in India once
 * the page is running, and a leaf whose day has passed takes itself off the page.
 */
export function TimeLeaf(
  props: { today: string } & ({ kind: "deadline"; date: string; label: string } | { kind: "start"; year: number }),
) {
  const hydrated = useHydrated();
  const today = hydrated ? todayInIndia() : props.today;

  if (props.kind === "deadline") {
    const days = daysBetween(today, props.date);
    if (days < 0) return null;
    const parts = dayParts(props.date);
    return (
      <div className="time-leaf" data-kind="deadline">
        <p className="time-leaf-label">{props.label}</p>
        <p className="time-leaf-date">
          <time dateTime={props.date}>
            <span className="time-leaf-day">{parts.day}</span>
            <span className="time-leaf-rest">
              <span className="time-leaf-month">
                {parts.month} {parts.year}
              </span>
              <span className="time-leaf-weekday">{parts.weekday}</span>
            </span>
          </time>
        </p>
        <p className="time-leaf-left" data-days={days}>
          {daysLeftText(days)}
        </p>
      </div>
    );
  }

  // The handbook gives early June for the first day; the month is as exact as the school has been.
  const days = daysBetween(today, `${props.year}-06-01`);
  if (days <= 0) return null;
  const weeks = Math.round(days / 7);
  return (
    <div className="time-leaf" data-kind="start">
      <p className="time-leaf-label">First day of school</p>
      <p className="time-leaf-date">
        <time dateTime={`${props.year}-06`}>
          <span className="time-leaf-day time-leaf-word">June</span>
          <span className="time-leaf-rest">
            <span className="time-leaf-month">{props.year}</span>
          </span>
        </time>
      </p>
      <p className="time-leaf-left" data-days={days}>
        {weeks >= 2 ? `About ${weeks} weeks away` : days === 1 ? "Tomorrow" : `${days} days away`}
      </p>
    </div>
  );
}

/** "37 days left" beside a date in running text, kept right by the visitor's own date in the same way. */
export function DaysLeft({ date, today }: { date: string; today: string }) {
  const hydrated = useHydrated();
  const days = daysBetween(hydrated ? todayInIndia() : today, date);
  if (days < 0) return null;
  return <span className="days-left">{daysLeftText(days)}</span>;
}
