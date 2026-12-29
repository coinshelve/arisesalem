import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "../../_actions/session";
import { PageHead, Tile } from "../../_parts/bits";
import { requireAdmin } from "@/lib/admin-auth";
import { newTab } from "@/lib/links";

export const metadata: Metadata = { title: "More" };

/** The parts of the panel a phone's menu has no room for. */
export default async function MorePage() {
  await requireAdmin("/admin/more");
  return (
    <>
      <PageHead title="More" />
      <nav className="tiles tiles-tall" aria-label="More of the panel">
        <Tile href="/admin/admissions" tone="yellow" title="Admissions" text="The year, the last date, seats, an offer, an open day" />
        <Tile href="/admin/calendar" tone="blue" title="Calendar" text="Holidays, exams and events for each school year" />
        <Tile href="/admin/school" tone="green" title="The school" text="Phone, hours, people, board results, connections" />
      </nav>
      <div className="row mt-5">
        <Link href="/" prefetch={false} className="btn btn-line" {...newTab}>
          Open the website<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        <form action={signOutAction}>
          <button type="submit" className="btn btn-line">
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}
