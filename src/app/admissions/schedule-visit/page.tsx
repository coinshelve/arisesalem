import { AdmissionsContacts } from "@/components/AdmissionsContacts";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Photo } from "@/components/Photo";
import { canDeliver } from "@/lib/deliver";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Schedule a Campus Visit",
  description:
    "Ask for a visit to the ARISE campus in Kuranguchavadi, Salem, on any day from Monday to Saturday. The office confirms each visit by reply.",
  path: "/admissions/schedule-visit",
  social: "campus",
});

export default function VisitPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Admissions", path: "/admissions" },
            { name: "Schedule a visit", path: "/admissions/schedule-visit" },
          ]}
        />
      </div>

      <div className="wrap section-tight grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-24">
        <div>
          <h1 className="title-1">Schedule a campus visit</h1>
          <p className="lead mt-4">
            Visits are from Monday to Saturday, and each is confirmed once the office has replied to you.
          </p>
          <div className="mt-10">
            <EnquiryForm kind="visit" canSend={canDeliver()} />
          </div>
        </div>
        <aside aria-labelledby="direct-title">
          <h2 id="direct-title" className="title-3 mb-4">
            Arrange it by phone
          </h2>
          <AdmissionsContacts />
          <Photo image={picture("campus-building-and-play-area")} sizes="(min-width: 64rem) 30vw, 100vw" className="ratio-4x3 mt-10 max-w-[35rem]" />
        </aside>
      </div>
    </>
  );
}
