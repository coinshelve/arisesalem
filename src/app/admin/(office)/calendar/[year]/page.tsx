import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "../../../_parts/bits";
import { CalendarEditor } from "../../../_parts/CalendarEditor";
import { schoolYears } from "@/content/calendars";
import { yearLabel } from "@/content/year";
import { requireAdmin } from "@/lib/admin-auth";
import { runningYear } from "@/lib/attention";
import { todayInIndia } from "@/lib/enquiry";
import { freshCalendars } from "@/lib/site";

export const metadata: Metadata = { title: "Calendar" };

/** One school year's calendar, to fill in, correct and publish. */
export default async function CalendarYearPage({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  await requireAdmin(`/admin/calendar/${encodeURIComponent(year)}`);
  const startYear = Number(year);
  const stored = await freshCalendars();
  const known = [...stored, ...schoolYears.filter((entry) => !stored.some((other) => other.startYear === entry.startYear))].sort((a, b) => b.startYear - a.startYear);
  const here = known.find((entry) => entry.startYear === startYear);
  // A year that exists, or one near enough to be worth starting.
  if (!/^20\d{2}$/.test(year) || (!here && Math.abs(startYear - runningYear(todayInIndia())) > 2)) notFound();

  const typed = stored.find((entry) => entry.startYear === startYear) ?? null;
  const previous = known.find((entry) => entry.startYear < startYear && entry.months.some((month) => month.days.length > 0)) ?? null;
  return (
    <>
      <Link href="/admin/calendar" className="back-link">
        All years
      </Link>
      <PageHead title={`${yearLabel(startYear)} calendar`} line={`June ${startYear} to March ${startYear + 1}. Press an entry to change it.`} />
      <CalendarEditor
        key={startYear}
        startYear={startYear}
        saved={here ? { year: { startYear, pdf: here.pdf, notes: here.notes, months: here.months }, waiting: typed?.waiting ?? [] } : null}
        published={here ? (typed ? typed.published : true) : false}
        stored={typed !== null}
        original={schoolYears.some((entry) => entry.startYear === startYear)}
        previous={previous}
      />
    </>
  );
}
