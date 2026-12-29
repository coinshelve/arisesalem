/**
 * What the office should look at next, worked out from what is stored: a calendar that has run
 * out, seat numbers about to come off the page, a portrait still missing. Plain rules, so the
 * tests can try any day of the year.
 */
import { yearLabel, type SchoolYear, type YearDay } from "@/content/year";
import type { PostCard } from "@/lib/blog";
import { addDays, campaignLimits, daysAwayText, daysBetween, plainDay, seatsAge, type Campaign } from "@/lib/campaign";
import { nextDate, type SpecialDay } from "@/lib/notices";
import type { Settings } from "@/lib/settings";

export type ToDo = { text: string; href: string; link: string };

/** The June the school year running on a day started in: it turns on 1 June. */
export const runningYear = (today: string) => Number(today.slice(0, 4)) - (today.slice(5) >= "06-01" ? 0 : 1);

export function toPutRight({
  today,
  settings,
  campaign,
  calendars,
  posts,
  told,
}: {
  today: string;
  settings: Settings;
  campaign: Campaign;
  /** Published calendars only */
  calendars: Pick<SchoolYear, "startYear">[];
  posts: Pick<PostCard, "date" | "published">[];
  /** Whether an email, a sheet or WhatsApp tells somebody when an enquiry arrives */
  told: boolean;
}): ToDo[] {
  const list: ToDo[] = [];
  const running = runningYear(today);
  const has = (start: number) => calendars.some((year) => year.startYear === start);

  if (!told) {
    list.push({ text: "Enquiries are kept here, but nobody is told by email or WhatsApp when one arrives.", href: "/admin/school#connections", link: "Connections" });
  }

  if (!has(running)) {
    list.push({ text: `The website has no ${yearLabel(running)} calendar, so parents see an older one.`, href: `/admin/calendar/${running}`, link: `Add ${yearLabel(running)}` });
  }
  // The next year's is wanted before the summer, while there is time to put it right.
  if (today.slice(5) >= "04-01" && today.slice(5) <= "05-31" && !has(running + 1)) {
    list.push({ text: `The ${yearLabel(running + 1)} calendar takes over on 1 June and is not in yet.`, href: `/admin/calendar/${running + 1}`, link: `Add ${yearLabel(running + 1)}` });
  }

  const age = seatsAge(campaign, today);
  if (campaign.open && age !== null && age >= campaignLimits.seatsWarnDays) {
    list.push(
      age > campaignLimits.seatsFreshDays
        ? { text: `Seats are off the Admissions page: they were last counted on ${plainDay(campaign.seatsOn)}.`, href: "/admin/admissions#seats", link: "Count again" }
        : {
            text: `Seats were last counted ${age} days ago. They come off the page on ${plainDay(addDays(campaign.seatsOn, campaignLimits.seatsFreshDays + 1))}.`,
            href: "/admin/admissions#seats",
            link: "Count again",
          },
    );
  }
  if (campaign.open && campaign.lastDate && campaign.lastDate < today) {
    list.push({ text: `The last date to apply, ${plainDay(campaign.lastDate)}, has passed and is off the page.`, href: "/admin/admissions#last-date", link: "Set a new one" });
  }

  const faceless = settings.people.filter((person) => !person.photo).length;
  if (faceless > 0) {
    list.push({
      text: faceless === 1 ? "One person on the About page has a drawn figure in place of a photo." : `${faceless} people on the About page have a drawn figure in place of a photo.`,
      href: "/admin/school#people",
      link: "Add photos",
    });
  }

  // Board results come out in May. From June, the March before should be there.
  const examYear = running;
  if (today.slice(5) >= "06-01" && !settings.results.some((result) => Number(result.year.slice(-4)) >= examYear)) {
    list.push({ text: `The March ${examYear} board results are not on the website yet.`, href: "/admin/school#results", link: "Add them" });
  }

  const last = posts.filter((post) => post.published && post.date <= today).map((post) => post.date).sort().at(-1);
  if (!last || daysBetween(last, today) > 45) {
    list.push({ text: last ? `The last blog post went up ${daysBetween(last, today)} days ago.` : "The blog has no posts yet.", href: "/admin/blog/new", link: "Write a post" });
  }
  return list;
}

/** Something worth a post, and what the post could start from. */
export type Idea = { title: string; why: string; start: "event" | "reminder" };

const ago = (days: number) => (days === 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`);
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What the blog could say next, out of the school's own calendar: what has just happened, and what parents have to be ready for. */
export function postIdeas({ today, days, special, titles }: { today: string; days: YearDay[]; special: SpecialDay[]; titles: string[] }): Idea[] {
  const told = titles.map((title) => title.toLowerCase());
  const ideas: Array<Idea & { near: number }> = [];
  const add = (title: string, near: number, why: string, start: Idea["start"]) => {
    if (!told.some((other) => other.includes(title.toLowerCase())) && !ideas.some((idea) => idea.title === title)) ideas.push({ title, why, start, near });
  };
  for (const day of days) {
    if (day.week) continue;
    const over = daysBetween(day.until ?? day.on, today);
    const ahead = daysBetween(today, day.on);
    if (day.kind === "event" && over >= 0 && over <= 14) add(day.what, over, `${ago(over)}: put up the photos`, "event");
    else if ((day.kind === "exam" || day.kind === "meeting" || day.kind === "event") && ahead > 0 && ahead <= 10) add(day.what, ahead, `${sentence(daysAwayText(ahead))}: what parents should know`, "reminder");
  }
  for (const entry of special) {
    const date = nextDate(entry, addDays(today, -7));
    const over = date ? daysBetween(date, today) : -99;
    if (over >= 0 && over <= 7) add(`${entry.name} at ARISE`, over, `${ago(over)}: put up the photos`, "event");
    else if (over < 0 && over >= -7) add(`${entry.name} at ARISE`, -over, `${sentence(daysAwayText(-over))}: how the school marks it`, "event");
  }
  return ideas.sort((a, b) => a.near - b.near).slice(0, 4).map(({ title, why, start }) => ({ title, why, start }));
}
