import { AdmissionDoors } from "@/components/admissions/AdmissionDoors";
import { AdmissionsBanner, AdmissionStats } from "@/components/admissions/AdmissionsBanner";
import { TimeLeaf } from "@/components/admissions/TimeLeaf";
import type { CampaignView } from "@/lib/campaign";
import { admissionMessage } from "@/lib/messages";
import type { Figure } from "@/lib/settings";

/**
 * The opening of the Admissions page, and the page advertisements lead to: the banner, two
 * figures, and the two things a parent can do, all on a phone's first screen. A last date or a
 * notice joins them only once the school sets one in the admin panel (src/lib/campaign.ts).
 */
export function AdmissionsHero({
  view,
  today,
  start,
  sample,
  figures,
}: {
  view: CampaignView;
  /** Today's date in India when the page was built */
  today: string;
  /** The June the school year being admitted to starts in */
  start: number;
  sample: boolean;
  /** The two figures under the banner, as the school has set them */
  figures: [Figure, Figure];
}) {
  return (
    <section className="adm-hero on-dark" aria-labelledby="admissions-title" data-place="opening">
      <AdmissionsBanner id="admissions-title" start={start} open={view.open} />
      <div className="wrap adm-hero-body">
        {sample && (
          <p className="adm-sample" role="note">
            Example dates and seats, shown on this preview copy only. The school sets the real ones in the admin panel.
          </p>
        )}
        <AdmissionStats figures={figures} priority />
        {view.deadline && <TimeLeaf date={view.deadline.date} label={view.deadline.label} today={today} />}
        <AdmissionDoors message={admissionMessage(start)} place="opening" />
        {view.notice && <p className="adm-notice">{view.notice}</p>}
      </div>
    </section>
  );
}
