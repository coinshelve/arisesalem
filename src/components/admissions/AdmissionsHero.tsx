import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TimeLeaf } from "@/components/admissions/TimeLeaf";
import { Photo } from "@/components/Photo";
import { WhatsAppLink, WhatsAppMark } from "@/components/WhatsAppLink";
import { Words } from "@/components/Words";
import { admissionsPhotos } from "@/content/admissions";
import { classTenResults } from "@/content/disclosure";
import { school } from "@/content/school";
import type { CampaignView } from "@/lib/campaign";
import { inAdmissionSeason, seasonName } from "@/lib/classes";
import { admissionMessage } from "@/lib/messages";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";

const [latestTen] = classTenResults;

/**
 * The opening of the Admissions page, and the page advertisements lead to.
 *
 * One thing to read (admissions are open, and for when), one thing to do (message the
 * admissions office on WhatsApp) and one alternative (ask for a call back). Beside it, a
 * photograph and a calendar leaf with the day that matters next. Everything dated comes from the
 * admin panel (src/lib/campaign.ts); with nothing set, the page says only what is always true.
 */
export function AdmissionsHero({
  view,
  today,
  start,
  sample,
}: {
  view: CampaignView;
  /** Today's date in India when the page was built */
  today: string;
  /** The June the school year being admitted to starts in */
  start: number;
  sample: boolean;
}) {
  const heading = view.open ? `Admissions for ${seasonName(today, start)} are\u00a0open.` : "Admissions";
  /** The day that matters next: the last date if one is set, otherwise the month school starts. */
  const leaf = !view.open ? null : view.deadline ? (
    <TimeLeaf kind="deadline" date={view.deadline.date} label={view.deadline.label} today={today} />
  ) : inAdmissionSeason(today) ? (
    <TimeLeaf kind="start" year={start} today={today} />
  ) : null;

  return (
    <section className="adm-hero on-dark" aria-labelledby="admissions-title" data-place="opening">
      <div className="wrap">
        <Breadcrumbs trail={[{ name: "Admissions", path: "/admissions" }]} className="adm-crumbs" />

        {sample && (
          <p className="adm-sample" role="note">
            Example dates and seats, shown on this preview copy only. The school sets the real ones in the admin panel.
          </p>
        )}

        <div className="adm-hero-grid" data-leaf={leaf ? "" : undefined}>
          <div className="adm-hero-copy">
            <p className="adm-school">
              <span className="hero-bars" aria-hidden="true" />
              {school.name}, {school.city}
            </p>
            <h1 id="admissions-title" className="display adm-title" {...reveal("words")}>
              <Words text={heading} />
            </h1>
            {leaf}
            <p className="lead adm-lead">
              {view.open
                ? "A CBSE school for Pre KG to Grade 12. Ask about your child's class on WhatsApp, or leave a number and the admissions office calls you."
                : "Places from Pre KG to Grade 12. Work out your child's class, follow the steps from enquiry to the first day, and tick off the documents as you gather them."}
            </p>

            {view.notice && <p className="adm-notice">{view.notice}</p>}

            <div className="actions adm-actions">
              <WhatsAppLink className="btn btn-primary" message={admissionMessage(start)} place="opening">
                <WhatsAppMark />
                WhatsApp the admissions office
              </WhatsAppLink>
              <a href="#call-back" className="btn btn-line">
                Request a call back
              </a>
            </div>

            <p className="adm-call">
              Or call{" "}
              <a href={school.enquiries.phoneHref} className="text-link">
                {school.enquiries.phoneDisplay}
              </a>
              , {school.officeHours.days}, {school.officeHours.time}.
            </p>

            <p className="adm-proof">
              {school.board} affiliation no. {school.affiliationNumber}. Class 10, {latestTen.year}: {latestTen.passed} of{" "}
              {latestTen.registered} passed.
            </p>
          </div>

          <div className="adm-hero-visual">
            <Photo image={picture(admissionsPhotos.opening)} sizes="(min-width: 64rem) 44vw, 100vw" className="adm-hero-photo" priority />
          </div>
        </div>
      </div>
    </section>
  );
}
