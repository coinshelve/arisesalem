import { AdmissionsContacts } from "@/components/AdmissionsContacts";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Photo } from "@/components/Photo";
import { canDeliver } from "@/lib/deliver";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Admission Enquiry",
  description:
    "Ask about admission to ARISE International School of Excellence, Salem, from Pre KG to Grade 12. Send the form, call or message the school.",
  path: "/admissions/enquiry",
  social: "admissions",
});

export default function EnquiryPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Admissions", path: "/admissions" },
            { name: "Enquiry", path: "/admissions/enquiry" },
          ]}
        />
      </div>

      <div className="wrap section-tight grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-24">
        <div>
          <h1 className="title-1">Admission enquiry</h1>
          <p className="lead mt-4">Two short steps. The school then calls you within 1 hour during school hours.</p>
          <div className="mt-10">
            <EnquiryForm kind="enquiry" canSend={canDeliver()} />
          </div>
        </div>
        <aside aria-labelledby="direct-title">
          <h2 id="direct-title" className="title-3 mb-4">
            Rather speak to someone?
          </h2>
          <AdmissionsContacts />
          <Photo image={picture("early-years-classroom-table")} sizes="(min-width: 64rem) 30vw, 100vw" className="ratio-4x3 mt-10" />
        </aside>
      </div>
    </>
  );
}
