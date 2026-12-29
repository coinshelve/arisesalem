import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FormPage } from "@/components/FormPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Admission Enquiry",
  description:
    "Ask about admission to ARISE International School of Excellence, Salem, from Pre KG to Grade 12. Give your name and number, and the school calls you.",
  path: "/admissions/enquiry",
  social: "admissions",
});

export default function EnquiryPage() {
  return (
    <FormPage
      kind="enquiry"
      title="Send an enquiry"
      photo="primary-students-with-books"
      crumbs={
        <Breadcrumbs
          trail={[
            { name: "Admissions", path: "/admissions" },
            { name: "Enquiry", path: "/admissions/enquiry" },
          ]}
        />
      }
    />
  );
}
