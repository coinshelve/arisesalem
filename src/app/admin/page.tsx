import type { Metadata } from "next";
import Link from "next/link";
import { AdminPanel } from "./AdminPanel";
import { SignIn } from "./SignIn";
import { signOutAction } from "./actions";
import { MIN_PASSWORD_LENGTH, adminPasswordState, isSignedIn } from "@/lib/admin-auth";
import { addDays, campaignLimits, campaignReport, plainDay } from "@/lib/campaign";
import { loadCampaignFresh } from "@/lib/campaign-store";
import { deliveryRoutes } from "@/lib/deliver";
import { todayInIndia } from "@/lib/enquiry";

export const metadata: Metadata = {
  title: "Admin",
  description: "The school's own page for setting the admission dates and seats shown on the website.",
  robots: { index: false, follow: false },
};

/** Always drawn for the person asking, never from a stored copy. */
export const dynamic = "force-dynamic";

/**
 * The admin panel: where the school sets what the Admissions page says about dates and seats.
 * It is not linked from the public site. See docs/admin-panel.md.
 */
export default async function AdminPage() {
  const passwordState = adminPasswordState();

  if (passwordState !== "ready") {
    return (
      <div className="wrap section-tight admin">
        <h1 className="title-2">Admin panel</h1>
        <div className="notice mt-8 max-w-[44rem]">
          <p className="font-bold">
            {passwordState === "missing" ? "The admin panel is not switched on yet." : "The admin password is too short."}
          </p>
          <p className="mt-2">
            {passwordState === "missing"
              ? "It needs a password before anyone can sign in."
              : `It must be at least ${MIN_PASSWORD_LENGTH} characters long before anyone can sign in.`}{" "}
            Whoever looks after the website sets it in the hosting settings, as an environment variable named{" "}
            <code>ADMIN_PASSWORD</code>, and deploys the site again.
          </p>
        </div>
      </div>
    );
  }

  if (!(await isSignedIn())) {
    return (
      <div className="wrap section-tight admin">
        <h1 className="title-2">Admin panel</h1>
        <p className="lead mt-4">For the school office: the admission dates and seats shown on the website.</p>
        <SignIn />
      </div>
    );
  }

  const today = todayInIndia();
  const { campaign, store, saved, problem } = await loadCampaignFresh();
  const routes = deliveryRoutes();

  return (
    <div className="wrap section-tight admin">
      <div className="admin-head">
        <div>
          <h1 className="title-2">Admissions campaign</h1>
          <p className="lead mt-3">
            What the Admissions page says about dates and seats. A save shows on the page straight away, and anything
            whose day has passed comes off by itself.
          </p>
        </div>
        <form action={signOutAction}>
          <button type="submit" className="btn btn-line">
            Sign out
          </button>
        </form>
      </div>

      {!store && (
        <div className="notice notice-error mt-8" role="alert">
          <p className="font-bold">There is nowhere to save yet</p>
          <p className="mt-1">
            The website needs a store for these settings. Whoever looks after the website connects a Blob store to the
            project in the hosting settings and deploys the site again. Until then nothing typed here can be kept.
          </p>
        </div>
      )}
      {problem && (
        <div className="notice notice-error mt-8" role="alert">
          <p className="font-bold">The saved campaign could not be read</p>
          <p className="mt-1">Saving is switched off so nothing is overwritten. Reload this page in a minute.</p>
        </div>
      )}

      <section className="admin-now" aria-labelledby="now-title">
        <h2 id="now-title" className="title-3">
          On the page today
        </h2>
        <p className="small text-muted mt-1">
          {saved && campaign.savedAt
            ? `As last saved on ${plainDay(todayInIndia(new Date(campaign.savedAt)))}.`
            : "Nothing has been saved yet, so the page shows only what is always true."}
        </p>
        <ul className="admin-report">
          {campaignReport(campaign, today).map((line) => (
            <li key={line.part} data-shown={line.shown ? "" : undefined}>
              <span className="admin-report-part">{line.part}</span>
              <span className="admin-report-state">{line.shown ? "Shown" : "Not shown"}</span>
              <span className="admin-report-text">{line.text}</span>
            </li>
          ))}
          <li data-shown={routes.email || routes.webhook ? "" : undefined}>
            <span className="admin-report-part">Enquiries and visits</span>
            <span className="admin-report-state">{routes.email || routes.webhook ? "Delivered" : "Not delivered"}</span>
            <span className="admin-report-text">
              {routes.email && routes.webhook
                ? "Sent to the school by email and to the connected system."
                : routes.email
                  ? "Sent to the school by email."
                  : routes.webhook
                    ? "Sent to the connected system."
                    : "The website has nowhere to send them, so the form hands the parent's details to WhatsApp instead."}
            </span>
          </li>
        </ul>
        <p className="mt-4">
          <Link href="/admissions" className="link-arrow" target="_blank" rel="noopener">
            The Admissions page
            <span className="sr-only"> (opens in a new tab)</span>
          </Link>
        </p>
      </section>

      <AdminPanel
        campaign={campaign}
        today={today}
        latest={addDays(today, campaignLimits.daysAhead)}
        canSave={Boolean(store) && !problem}
      />
    </div>
  );
}
