import type { Metadata } from "next";
import Link from "next/link";
import { DaySwitch } from "../_parts/DaySwitch";
import { EnquiryDays } from "../_parts/EnquiryDays";
import { LeadCard, type DeskFacts } from "../_parts/LeadCard";
import { Leaf, PageHead, StripNow, Tile, inWords } from "../_parts/bits";
import { yearLabel } from "@/content/year";
import { requireAdmin } from "@/lib/admin-auth";
import { toPutRight } from "@/lib/attention";
import { cardOf } from "@/lib/blog";
import { loadPosts } from "@/lib/blog-store";
import { addDays, campaignView, daysAwayText, daysBetween, longDay, plainDay } from "@/lib/campaign";
import { loadCampaignFresh } from "@/lib/campaign-store";
import { deliveryRoutes } from "@/lib/deliver";
import { loadBook } from "@/lib/lead-store";
import { clockOn, dayList, dueAt, perDay, type Lead } from "@/lib/leads";
import { newTab } from "@/lib/links";
import { nextDate, stripOn, type SpecialDay } from "@/lib/notices";
import { indiaClock, nextWorkingDay, officeState } from "@/lib/office";
import { calendarOn, freshNotices, loadCalendars, loadFrame } from "@/lib/site";

export const metadata: Metadata = { title: "Desk" };

/** Read once, outside the drawing of the page: a clock is not something a component may depend on. */
const clock = () => Date.now();
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The first page of the panel: the parents to ring, in the order their hour runs out, and under
 * them everything else the office may want to do today.
 */
export default async function DeskPage() {
  await requireAdmin();
  const now = clock();
  const today = indiaClock(now).day;
  const [book, frame, notices, calendars, calendar, { campaign }, posts] = await Promise.all([
    loadBook(),
    loadFrame(),
    freshNotices(),
    loadCalendars(),
    calendarOn(today),
    loadCampaignFresh(),
    loadPosts(),
  ]);
  const { settings, reach, closed, strip, start } = frame;
  const due = (lead: Lead) => dueAt(lead, reach.hours, closed);
  const { waiting, again, visits } = dayList(book, today, due);
  const late = waiting.filter((lead) => clockOn(due(lead), now).tone === "late").length;
  const facts: DeskFacts = { today, now, nextDay: nextWorkingDay(today, reach.hours, closed), hours: reach.hours.time };
  const routes = deliveryRoutes();

  const title =
    late > 0
      ? `${inWords(late)} ${late === 1 ? "parent has" : "parents have"} waited longer than an hour.`
      : waiting.length > 0
        ? `${inWords(waiting.length)} ${waiting.length === 1 ? "parent is" : "parents are"} waiting for your call.`
        : book.length === 0
          ? "No enquiries yet."
          : "Every parent has been called.";

  // Visits that need a word today: those due today, and those whose day has gone by.
  const visitsNow = visits.filter((lead) => lead.next && lead.next <= today);
  const visitsAhead = visits.filter((lead) => lead.next > today);

  // The next month and a half, in one list: the school's special days, its calendar, visits and the campaign's own dates.
  type Coming = { day: string; text: string; note: string; tone: string; special?: SpecialDay };
  const view = campaignView(campaign, today);
  const until = addDays(today, 45);
  const coming: Coming[] = [
    ...notices.days.flatMap((special): Coming[] => {
      const day = nextDate(special, today);
      return day && day <= until ? [{ day, text: special.name, note: special.on ? "greeting on the website" : "no greeting", tone: "yellow", special }] : [];
    }),
    ...calendar.year.months.flatMap((month) =>
      month.days
        .filter((day) => !day.week && day.on >= today && day.on <= addDays(today, 21))
        .map((day): Coming => ({ day: day.on, text: day.what, note: "school calendar", tone: day.kind === "holiday" ? "burgundy" : "blue" })),
    ),
    ...visitsAhead.map((lead): Coming => ({ day: lead.next, text: `${lead.parentName} visits`, note: lead.grade, tone: "green" })),
    ...(view.deadline ? [{ day: view.deadline.date, text: view.deadline.label, note: "on the Admissions page", tone: "blue" }] : []),
    ...(view.openDay ? [{ day: view.openDay.date, text: view.openDay.title || "Open day", note: "on the Admissions page", tone: "blue" }] : []),
  ]
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, 8);

  const todo = toPutRight({ today, settings, campaign, calendars, posts: posts.map(cardOf), told: routes.email || routes.webhook || routes.whatsapp });
  const latest = posts.find((post) => post.published && post.date <= today);
  const office = officeState(now, reach.hours, closed);

  return (
    <>
      <PageHead
        title={title}
        line={
          <>
            {longDay(today)}. <span className="office-state" data-open={office.open ? "" : undefined}>{office.text}</span>
          </>
        }
      />

      <div className="desk">
        <div className="desk-main">
          {waiting.length > 0 && (
            <section aria-labelledby="waiting-title">
              <h2 id="waiting-title">Ring these first</h2>
              {waiting.slice(0, 12).map((lead) => (
                <LeadCard key={lead.id} lead={lead} due={due(lead)} facts={facts} />
              ))}
              {waiting.length > 12 && (
                <Link href="/admin/enquiries?show=new" className="more-link">
                  See all {waiting.length}
                </Link>
              )}
            </section>
          )}
          {visitsNow.length > 0 && (
            <section aria-labelledby="visits-title">
              <h2 id="visits-title">{visitsNow.every((lead) => lead.next === today) ? "Visiting today" : "Visits: did they come?"}</h2>
              {visitsNow.map((lead) => (
                <LeadCard key={lead.id} lead={lead} due={due(lead)} facts={facts} />
              ))}
            </section>
          )}
          {again.length > 0 && (
            <section aria-labelledby="again-title">
              <h2 id="again-title">Ring again today</h2>
              {again.map((lead) => (
                <LeadCard key={lead.id} lead={lead} due={due(lead)} facts={facts} />
              ))}
            </section>
          )}
          {waiting.length + visitsNow.length + again.length === 0 && (
            <div className="desk-clear">
              <p>
                {book.length === 0
                  ? "When a parent sends the form on the website, their name, number and grade appear here, with a clock for the call we promise within the hour."
                  : "The next enquiry will appear here by itself, with a clock for the call we promise within the hour."}
              </p>
              {book.length > 0 && <Link href="/admin/enquiries">All enquiries</Link>}
            </div>
          )}
        </div>

        <div className="desk-side">
          <nav className="tiles" aria-label="Quick work">
            <Tile href="/admin/notices?new=closed" tone="burgundy" title="School closed" text="Rain, an election, a holiday: tell every parent" />
            <Tile href="/admin/notices?new=notice" tone="blue" title="Put up a notice" text="A line at the top of every page" />
            <Tile href="/admin/blog/new" tone="green" title="Write a post" text="News and photos for the blog" />
            <Tile href="/admin/admissions" tone="yellow" title="Seats and dates" text="What the Admissions page says" />
          </nav>

          <section className="slab desk-coming" aria-labelledby="coming-title">
            <h2 id="coming-title">Coming up</h2>
            {coming.length === 0 ? (
              <p>Nothing in the next weeks.</p>
            ) : (
              <ul className="coming">
                {coming.map((entry) => (
                  <li key={`${entry.day}-${entry.text}`}>
                    <Leaf day={entry.day} tone={entry.tone} />
                    <div>
                      <strong>{entry.text}</strong>
                      <span>
                        {sentence(daysAwayText(daysBetween(today, entry.day)))}, {entry.note}
                      </span>
                    </div>
                    {entry.special && <DaySwitch day={entry.special} date={entry.day} />}
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/notices#days" className="more-link">
              All special days
            </Link>
          </section>

          <section className="slab desk-now" aria-labelledby="now-title">
            <h2 id="now-title">On the website now</h2>
            <StripNow items={strip} today={today} />
            <dl className="now-list">
              <div>
                <dt>Admissions</dt>
                <dd>
                  {campaign.open ? "Open" : "Marked closed"} for {yearLabel(start)}
                  {view.deadline && `, until ${plainDay(view.deadline.date)}`}
                </dd>
                <dd>
                  <Link href="/admin/admissions">Change</Link>
                </dd>
              </div>
              <div>
                <dt>Notice</dt>
                <dd>{stripOn(strip, today)?.title ?? "None"}</dd>
                <dd>
                  <Link href="/admin/notices">Change</Link>
                </dd>
              </div>
              <div>
                <dt>Calendar</dt>
                <dd>
                  {yearLabel(calendar.year.startYear)}
                  {calendar.state === "ended" && ", which has ended"}
                </dd>
                <dd>
                  <Link href="/admin/calendar">Change</Link>
                </dd>
              </div>
              <div>
                <dt>Latest post</dt>
                <dd>{latest ? latest.title : "None"}</dd>
                <dd>
                  <Link href="/admin/blog">Change</Link>
                </dd>
              </div>
            </dl>
            <Link href="/" prefetch={false} className="more-link" {...newTab}>
              Open the website<span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </section>

          {todo.length > 0 && (
            <section className="slab desk-todo" aria-labelledby="todo-title">
              <h2 id="todo-title">When there is time</h2>
              <ul className="todo">
                {todo.map((entry) => (
                  <li key={entry.text}>
                    <span>{entry.text}</span>
                    <Link href={entry.href}>{entry.link}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section className="slab desk-chart" aria-label="Enquiries by day">
          <EnquiryDays days={perDay(book, today)} />
        </section>
      </div>
    </>
  );
}
