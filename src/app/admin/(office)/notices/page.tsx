import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, PageHead, StripNow } from "../../_parts/bits";
import { NoticeForm, type NoticeStart } from "../../_parts/NoticeForm";
import { NoticeTools } from "../../_parts/NoticeTools";
import { SpecialDays, type DayRow } from "../../_parts/SpecialDays";
import type { YearDay } from "@/content/year";
import { requireAdmin } from "@/lib/admin-auth";
import { addDays, dayParts, shortDay } from "@/lib/campaign";
import { knownDays, nextDate, stripItems, stripOn, type Notice, type SpecialDay } from "@/lib/notices";
import { indiaClock, nextWorkingDay } from "@/lib/office";
import { liveUrl } from "@/lib/seo";
import { calendarOn, freshNotices, loadFrame } from "@/lib/site";

export const metadata: Metadata = { title: "Notices" };

/** Read once, outside the drawing of the page. */
const clock = () => Date.now();

/** Words a calendar may use for a day whose date moves. */
const otherNames: Record<string, RegExp> = {
  pongal: /pongal/i,
  ramzan: /ramzan|ramadan|eid.?ul.?fitr|idu'?l fitr/i,
  bakrid: /bakrid|eid.?ul.?adha|idu'?l zuha/i,
  deepavali: /deepavali|diwali/i,
};
const inCalendar = (days: YearDay[], special: SpecialDay, today: string) =>
  special.yearly ? "" : (days.find((day) => !day.week && day.on >= today && (otherNames[special.id]?.test(day.what) ?? day.what.toLowerCase().includes(special.name.toLowerCase())))?.on ?? "");

/** What the days coming up in the school calendar could be a notice about. */
function startsFrom(days: YearDay[], today: string, closed: boolean): NoticeStart[] {
  const until = addDays(today, closed ? 45 : 21);
  return days
    .filter((day) => !day.week && (day.until ?? day.on) >= today && day.on <= until && (day.kind === "holiday") === closed && day.kind !== "school")
    .slice(0, 4)
    .map((day) => {
      const { weekday, day: number, month } = dayParts(day.on);
      const when = day.until ? `${shortDay(day.on)} to ${shortDay(day.until)}` : `${weekday}, ${number} ${month}`;
      return closed
        ? { label: `${day.what}, ${when}`, title: day.what, from: day.on, until: day.until ?? day.on }
        : { label: `${day.what}, ${when}`, title: `${day.what}: ${when}`, from: today, until: day.until ?? day.on };
    });
}

/** What stands at the top of the website: closures, notices and greetings on special days. */
export default async function NoticesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin("/admin/notices");
  const asked = await searchParams;
  const now = clock();
  const { day: today, minute } = indiaClock(now);
  const [stored, frame, calendar] = await Promise.all([freshNotices(), loadFrame(), calendarOn(today)]);
  const { reach, closed } = frame;
  const days = calendar.year.months.flatMap((month) => month.days);

  const strip = stripItems(stored, today);
  const showing = stripOn(strip, today);
  const notices = [...stored.notices].sort((a, b) => Number(a.until < today) - Number(b.until < today) || a.from.localeCompare(b.from));

  const changing = stored.notices.find((notice) => notice.id === asked.change) ?? null;
  const again = stored.notices.find((notice) => notice.id === asked.again) ?? null;
  const kind = changing?.kind ?? again?.kind ?? (asked.new === "closed" || asked.new === "notice" ? asked.new : null);
  // Before the school day starts a closure is most likely about today, after that about the next one.
  const opening = Number(reach.hours.opens.slice(0, 2)) * 60 + Number(reach.hours.opens.slice(3, 5));
  const first = minute < opening && !closed.includes(today) ? today : nextWorkingDay(today, reach.hours, closed);
  const copy: Notice | null = again && { ...again, id: "", from: again.kind === "closed" ? first : today, until: again.kind === "closed" ? first : addDays(today, 7) };

  const rows: DayRow[] = stored.days
    .map((day) => ({
      day,
      next: nextDate(day, today),
      suggested: inCalendar(days, day, today),
      own: !knownDays.some((known) => known.id === day.id),
    }))
    .sort((a, b) => (a.next || "9999").localeCompare(b.next || "9999") || a.day.name.localeCompare(b.day.name));

  const stateOf = (notice: Notice) => {
    if (notice.until < today) return { tone: "draft", text: `Ended on ${shortDay(notice.until)}` };
    if (showing?.id === notice.id) return { tone: "live", text: `On the website now, until ${shortDay(notice.until)}` };
    const starts = notice.kind === "closed" ? addDays(notice.from, -1) : notice.from;
    if (starts > today) return { tone: "later", text: `Goes up on ${shortDay(starts)}` };
    return { tone: "later", text: "Waiting: another notice is shown first" };
  };

  return (
    <>
      <PageHead title="Notices" line="What stands at the top of every page of the website. Everything comes down by itself when its last day is over.">
        <Link href="/admin/notices?new=closed" className="btn btn-danger">
          School closed
        </Link>
        <Link href="/admin/notices?new=notice" className="btn btn-blue">
          Write a notice
        </Link>
      </PageHead>

      {kind && (
        <NoticeForm
          key={`${asked.new}-${asked.change}-${asked.again}`}
          kind={kind}
          notice={changing ?? copy}
          today={today}
          first={first}
          hours={reach.hours}
          closed={closed}
          starts={startsFrom(days, today, kind === "closed")}
          site={liveUrl}
        />
      )}

      <section className="now-up" aria-labelledby="now-up-title">
        <h2 id="now-up-title">On the website today</h2>
        <StripNow items={strip} today={today} />
        {notices.length > 0 && (
          <ul className="entries">
            {notices.map((notice) => {
              const state = stateOf(notice);
              return (
                <li key={notice.id} className="entry">
                  <Leaf day={notice.from} tone={notice.kind === "closed" ? "burgundy" : undefined} />
                  <div className="entry-words">
                    <h3>{notice.title}</h3>
                    <p>
                      <span className="entry-state" data-tone={state.tone}>
                        {state.text}
                      </span>
                    </p>
                  </div>
                  <NoticeTools notice={notice} ended={notice.until < today} site={liveUrl} />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section id="days" aria-labelledby="days-title">
        <h2 id="days-title">Special days</h2>
        <p>Switch a day on and the website greets every parent that day, in the colours of the logo. Days that fall on the same date stay on year after year.</p>
        <SpecialDays rows={rows} today={today} />
      </section>
    </>
  );
}
