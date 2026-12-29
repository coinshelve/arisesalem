import "@/app/globals.css";
import type { ReactNode } from "react";
import { Arrival } from "@/components/Arrival";
import { ContactDock } from "@/components/ContactDock";
import { EnquiryDialog } from "@/components/EnquiryDialog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { NoticeStrip } from "@/components/NoticeStrip";
import { PageEnter } from "@/components/PageEnter";
import { SchoolProvider } from "@/components/SchoolProvider";
import { school } from "@/content/school";
import { canDeliver } from "@/lib/deliver";
import { picture, socialImage } from "@/lib/media";
import { liveUrl, schoolId, siteUrl, websiteId } from "@/lib/seo";
import type { Reach } from "@/lib/settings";
import { loadFrame } from "@/lib/site";

const bare = (href: string) => href.replace("tel:", "");

const organisation = (reach: Reach) => ({
  "@graph": [
    {
      "@type": "School",
      "@id": schoolId,
      name: school.name,
      url: `${siteUrl}/`,
      logo: `${liveUrl}/brand/arise-logo.png`,
      image: `${liveUrl}${socialImage("home")}`,
      telephone: bare(reach.phone.href),
      email: reach.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${school.address.street}, ${school.address.locality}`,
        addressLocality: school.address.city,
        addressRegion: school.address.region,
        postalCode: school.address.postalCode,
        addressCountry: school.address.countryCode,
      },
      identifier: {
        "@type": "PropertyValue",
        propertyID: "CBSE affiliation number",
        value: school.affiliationNumber,
      },
      contactPoint: [
        { "@type": "ContactPoint", contactType: "admissions", telephone: bare(reach.phone.href), email: reach.email },
        { "@type": "ContactPoint", contactType: "school office", telephone: bare(reach.office.phones[0].href), email: reach.office.email },
      ],
      sameAs: school.social.map((item) => item.href),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${siteUrl}/`,
      name: school.name,
      publisher: { "@id": schoolId },
      inLanguage: "en-IN",
    },
  ],
});

/**
 * Everything around a public page: today's notice, the header, the footer, the enquiry pop-up and
 * the ways to reach the school that stay on the screen. The details in it are the ones last saved
 * in the admin panel.
 */
export async function SiteShell({ children }: { children: ReactNode }) {
  const { reach, closed, strip, today } = await loadFrame();
  return (
    <SchoolProvider value={{ reach, closed }}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <NoticeStrip items={strip} today={today} />
      <Header reach={reach} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <PageEnter />
      <EnquiryDialog canSend={canDeliver()} photo={picture("primary-students-with-books")} />
      <Arrival />
      <Footer reach={reach} />
      <ContactDock />
      <JsonLd data={organisation(reach)} />
    </SchoolProvider>
  );
}
