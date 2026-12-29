import Link from "next/link";
import type { Metadata } from "next";
import { AdmissionPath } from "@/components/admissions/AdmissionPath";
import { AdmissionsHero } from "@/components/admissions/AdmissionsHero";
import { CampaignBoard } from "@/components/admissions/CampaignBoard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { admissionsPhotos, weekAtArise } from "@/content/admissions";
import { addressOneLine, school } from "@/content/school";
import { campaignView } from "@/lib/campaign";
import { loadCampaign } from "@/lib/campaign-store";
import { schoolYearLabel } from "@/lib/classes";
import { todayInIndia } from "@/lib/enquiry";
import { external } from "@/lib/links";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { loadFrame } from "@/lib/site";

/**
 * Rebuilt every hour, so the dates count down and anything whose day has passed comes off the
 * page without anyone deploying. A save in the admin panel rebuilds it at once.
 */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const year = schoolYearLabel((await loadFrame()).start);
  return pageMetadata({
    title: `Admissions ${year}: Pre KG to Grade 12, CBSE`,
    description: `Admissions for ${year} at ARISE International School of Excellence, Salem. Give your name and number, and the school calls you.`,
    path: "/admissions",
    social: "admissions",
  });
}

export default async function AdmissionsPage() {
  const today = todayInIndia();
  const { settings, start } = await loadFrame();
  const { campaign, sample } = await loadCampaign();
  const view = campaignView(campaign, today);

  return (
    <>
      <AdmissionsHero view={view} today={today} start={start} sample={sample} figures={settings.figures} />

      <CampaignBoard view={view} today={today} start={start} />

      <section aria-labelledby="week-title">
        <h2 id="week-title" className="sr-only">
          Studies, Skills and Sports in every week
        </h2>
        <ul className="week-board">
          {weekAtArise.map((part) => (
            <li key={part.name} className="week-part" data-tone={part.tone}>
              <Photo image={picture(part.photo)} sizes="(min-width: 64rem) 33vw, 100vw" reveal={false} />
              <div className="week-words">
                <h3>{part.name}</h3>
                <p>{part.text}</p>
                <Link href={part.href} className="link-arrow">
                  {part.link}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <AdmissionPath />

      <section className="section on-white" aria-labelledby="questions-title">
        <div className="wrap">
          <h2 id="questions-title" className="title-2">
            Questions parents ask
          </h2>
          <div className="mt-6 grid gap-x-20 gap-y-6 md:grid-cols-2">
            <div>
              <h3 className="title-3">What age can my child start?</h3>
              <p className="mt-2">
                LKG takes children who are four by 31 May, and Grade 1 takes children who are six. For Pre KG, ask the office.
              </p>
            </div>
            <div>
              <h3 className="title-3">Which board does the school follow?</h3>
              <p className="mt-2">
                CBSE, to Grade 12. The affiliation number is {school.affiliationNumber}, and the letter is in the{" "}
                <Link href="/resources/mandatory-public-disclosure#documents" className="text-link">
                  public disclosure
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="title-3">Is there school transport?</h3>
              <p className="mt-2">Yes, in GPS enabled vehicles. Ask the office whether a route serves your area.</p>
            </div>
            <div>
              <h3 className="title-3">Where is the school?</h3>
              <p className="mt-2">
                {addressOneLine}.{" "}
                <a href={school.map.directionsHref} className="text-link" {...external}>
                  Directions on Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <VisitBand photo={admissionsPhotos.closing} />

      <Breadcrumbs trail={[{ name: "Admissions", path: "/admissions" }]} className="sr-only" />
    </>
  );
}
