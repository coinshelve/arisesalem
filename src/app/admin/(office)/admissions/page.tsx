import type { Metadata } from "next";
import { AdmissionsEditor } from "../../_parts/AdmissionsEditor";
import { PageHead } from "../../_parts/bits";
import { requireAdmin } from "@/lib/admin-auth";
import { addDays, campaignLimits } from "@/lib/campaign";
import { loadCampaignFresh } from "@/lib/campaign-store";
import { admissionYear } from "@/lib/classes";
import { todayInIndia } from "@/lib/enquiry";
import { freshSettings } from "@/lib/site";

export const metadata: Metadata = { title: "Admissions" };

/** What the Admissions page says that changes: the year, the last date, seats, an offer, an open day. */
export default async function AdmissionsDeskPage() {
  await requireAdmin("/admin/admissions");
  const today = todayInIndia();
  const [{ campaign }, settings] = await Promise.all([loadCampaignFresh(), freshSettings()]);
  return (
    <>
      <PageHead title="Admissions" line="What parents read before they send an enquiry. Give only what is true today: anything whose day has passed comes off by itself." />
      <AdmissionsEditor
        campaign={campaign}
        admissionStart={settings.admissionStart}
        figures={settings.figures}
        automatic={admissionYear(today)}
        today={today}
        latest={addDays(today, campaignLimits.daysAhead)}
      />
    </>
  );
}
