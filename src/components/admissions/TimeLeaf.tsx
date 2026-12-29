"use client";

import { daysBetween, daysLeftText, dayParts } from "@/lib/campaign";
import { todayInIndia } from "@/lib/enquiry";
import { useHydrated } from "@/lib/useHydrated";

/**
 * A leaf from a desk calendar at the opening of the Admissions page: the last date the school has
 * set in the admin panel, and the days to it. With no date set there is no leaf.
 *
 * The page is built ahead of time, so the count it was built with (`today`) is replaced by the
 * visitor's own date in India once the page is running, and a leaf whose day has passed takes
 * itself off the page.
 */
export function TimeLeaf({ date, label, today }: { date: string; label: string; today: string }) {
  const hydrated = useHydrated();
  const days = daysBetween(hydrated ? todayInIndia() : today, date);
  if (days < 0) return null;
  const parts = dayParts(date);
  return (
    <div className="time-leaf">
      <p className="time-leaf-date">
        <span className="time-leaf-label">{label}</span>
        <time dateTime={date}>
          {parts.weekday}, {parts.day} {parts.month} {parts.year}
        </time>
      </p>
      <p className="time-leaf-left" data-days={days}>
        {daysLeftText(days)}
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
