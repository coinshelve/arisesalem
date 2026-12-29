import type { Metadata } from "next";
import Link from "next/link";
import { ClearOld } from "../../_parts/ClearOld";
import { LeadCard, type DeskFacts } from "../../_parts/LeadCard";
import { PageHead } from "../../_parts/bits";
import { requireAdmin } from "@/lib/admin-auth";
import { addDays } from "@/lib/campaign";
import { loadBook } from "@/lib/lead-store";
import { dueAt, leadLimits, leadStatusNames, leadStatuses, type Lead, type LeadStatus } from "@/lib/leads";
import { indiaClock, nextWorkingDay } from "@/lib/office";
import { dialled } from "@/lib/settings";
import { loadFrame } from "@/lib/site";

export const metadata: Metadata = { title: "Enquiries" };

const PER_PAGE = 25;
const clock = () => Date.now();
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** A name, a grade, an email, a note, or any part of a phone number however it was typed. */
function matches(lead: Lead, wanted: string) {
  const digits = wanted.replace(/\D/g, "");
  if (digits.length >= 3 && digits.length >= wanted.replace(/\s/g, "").length - 1) return dialled(lead.phone).includes(digits.replace(/^0+/, ""));
  const text = [lead.parentName, lead.grade, lead.email, lead.note, lead.ref].join(" ").toLowerCase();
  return wanted
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

/** The enquiry book: every parent who has written, by where they stand, with a search and a copy for Excel. */
export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin("/admin/enquiries");
  const asked = await searchParams;
  const now = clock();
  const today = indiaClock(now).day;
  const [book, { reach, closed }] = await Promise.all([loadBook(), loadFrame()]);

  const wanted = one(asked.q).trim().slice(0, 80);
  const show = leadStatuses.includes(one(asked.show) as LeadStatus) ? (one(asked.show) as LeadStatus) : "all";
  const inSearch = wanted ? book.filter((lead) => matches(lead, wanted)) : book;
  const shown = show === "all" ? inSearch : inSearch.filter((lead) => lead.status === show);
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(one(asked.page), 10) || 1));
  const facts: DeskFacts = { today, now, nextDay: nextWorkingDay(today, reach.hours, closed), hours: reach.hours.time };

  const link = (change: { show?: string; page?: number }) => {
    const query = new URLSearchParams();
    const nextShow = change.show ?? show;
    if (nextShow !== "all") query.set("show", nextShow);
    if (wanted) query.set("q", wanted);
    if (change.page && change.page > 1) query.set("page", String(change.page));
    return `/admin/enquiries${query.size ? `?${query}` : ""}`;
  };

  // Kept no longer than they are of use: a finished enquiry more than a year old can go.
  const yearAgo = addDays(today, -365);
  const old = book.filter((lead) => (lead.status === "closed" || lead.status === "joined") && (lead.again || lead.at).slice(0, 10) < yearAgo).map((lead) => lead.id);

  return (
    <>
      <PageHead title="Enquiries" line={book.length === 0 ? "Every parent who sends the form is kept here." : `${book.length} ${book.length === 1 ? "parent" : "parents"} so far, the newest first.`}>
        {book.length > 0 && (
          <a href="/admin/enquiries/export" className="btn btn-line" download>
            Download for Excel
          </a>
        )}
      </PageHead>

      {book.length > leadLimits.warnAt && (
        <p className="notice notice-error mb-4">The book is getting very full. Download it for Excel, then delete the enquiries you no longer need.</p>
      )}

      {book.length > 0 && (
        <>
          <form className="find" role="search" action="/admin/enquiries">
            {show !== "all" && <input type="hidden" name="show" value={show} />}
            <label htmlFor="find" className="sr-only">
              Find a parent by name, phone, grade or note
            </label>
            <input id="find" name="q" type="search" className="input" defaultValue={wanted} placeholder="Name, phone, grade or note" enterKeyHint="search" />
            <button type="submit" className="btn btn-blue">
              Find
            </button>
          </form>

          <nav className="stages" aria-label="Where enquiries stand">
            <ul>
              {(["all", ...leadStatuses] as const).map((status) => {
                const count = status === "all" ? inSearch.length : inSearch.filter((lead) => lead.status === status).length;
                return (
                  <li key={status}>
                    <Link href={link({ show: status })} aria-current={status === show ? "page" : undefined} data-status={status}>
                      <strong>{count}</strong>
                      {status === "all" ? "All" : leadStatusNames[status]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}

      <div className="book">
        {shown.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((lead) => (
          <LeadCard key={lead.id} lead={lead} due={dueAt(lead, reach.hours, closed)} facts={facts} />
        ))}
        {shown.length === 0 && (
          <p className="desk-clear">
            {book.length === 0
              ? "Nobody has written yet. The first enquiry from the website will appear here."
              : wanted
                ? `Nobody here matches "${wanted}".`
                : "Nobody stands here at the moment."}
          </p>
        )}
      </div>

      {pages > 1 && (
        <nav className="pages" aria-label="More enquiries">
          {page > 1 && (
            <Link href={link({ page: page - 1 })} className="btn btn-line">
              Newer
            </Link>
          )}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={link({ page: page + 1 })} className="btn btn-line">
              Older
            </Link>
          )}
        </nav>
      )}

      {old.length > 0 && <ClearOld ids={old} />}
    </>
  );
}
