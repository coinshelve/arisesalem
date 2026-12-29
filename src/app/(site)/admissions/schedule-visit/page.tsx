import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FormPage } from "@/components/FormPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Schedule a Campus Visit",
  description:
    "Ask for a visit to the ARISE campus in Kuranguchavadi, Salem. Give your name and number, and the school calls you to fix the day.",
  path: "/admissions/schedule-visit",
  social: "campus",
});

export default function VisitPage() {
  return (
    <FormPage
      kind="visit"
      title="Schedule a visit"
      photo="expo-band-on-the-path"
      crumbs={
        <Breadcrumbs
          trail={[
            { name: "Admissions", path: "/admissions" },
            { name: "Schedule a visit", path: "/admissions/schedule-visit" },
          ]}
        />
      }
    />
  );
}
