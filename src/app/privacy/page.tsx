import { Breadcrumbs } from "@/components/Breadcrumbs";
import { school } from "@/content/school";
import { canDeliver } from "@/lib/deliver";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description:
    "What the ARISE Salem website does with the details you give it: the enquiry and call-back forms, WhatsApp links, maps and videos, and photographs.",
  path: "/privacy",
});

const canSend = canDeliver();

export default function PrivacyPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Privacy", path: "/privacy" }]} />
      </div>

      <div className="wrap section-tight">
        <h1 className="title-1">Privacy</h1>
        <div className="prose mt-8">
          <p>This page describes what happens to details you give through this website.</p>

          <h2>Enquiry, visit and call-back forms</h2>
          <p>
            The enquiry and visit forms ask for a parent or guardian&apos;s name, phone number, an optional email address,
            the grade you are asking about, how to contact you, an optional message and, for a visit, a preferred day. The
            call-back form on the Admissions page asks for a name, a phone number, the class and a time of day to ring.
            None of them asks for a child&apos;s name or other details that identify a child.
          </p>
          {canSend ? (
            <p>
              Once a form is sent, the details go from this website to the school, by email through a delivery service or
              into the system the school uses for enquiries, so that it can reply to you. The website keeps no copy of
              its own.
            </p>
          ) : (
            <p>
              The website does not store or send these details. It places them in a WhatsApp or email message that you
              check and send yourself. Opening WhatsApp passes the message text to WhatsApp, which handles it under its own
              privacy policy.
            </p>
          )}

          <h2>WhatsApp links</h2>
          <p>
            A WhatsApp link opens WhatsApp with a first message already written, for you to change or send. Nothing
            reaches the school until you send it from WhatsApp, which handles the message under its own privacy policy.
          </p>

          <h2>Advertisements</h2>
          <p>
            If you arrive from one of the school&apos;s advertisements, the name of that advertisement, taken from the
            link, is kept in your browser for that tab only. It is added as a last line to a WhatsApp message or a form
            you choose to send, where you can see it and remove it, so the school knows which advertisement you saw. It
            is not a cookie, and it goes nowhere unless you send it.
          </p>

          <h2>Cookies and tracking</h2>
          <p>
            The website sets no cookies for visitors and uses no analytics or advertising trackers. Google Maps and
            YouTube, once they load, may set their own (see below). The one cookie the website itself sets is for school
            staff, when they sign in to the page where the admission dates are kept.
          </p>
          <p>
            The company that hosts the website keeps routine technical records, such as IP address and browser type, to run
            and protect the service.
          </p>

          <h2>Maps and videos</h2>
          <p>
            The maps on the home and contact pages load from Google Maps as they come into view, and YouTube videos
            load only once one is started. Once loaded, Google&apos;s own privacy policy applies to them.
          </p>

          <h2>Photographs</h2>
          <p>
            Photographs show students, staff and events at the school. If you want to ask about a photograph of your child,
            including asking for it to be removed, write to{" "}
            <a href={`mailto:${school.enquiries.email}`}>{school.enquiries.email}</a>.
          </p>

          <h2>Questions</h2>
          <p>
            For anything about your details, write to <a href={`mailto:${school.office.email}`}>{school.office.email}</a>{" "}
            or call{" "}
            <a href={school.enquiries.phoneHref}>{school.enquiries.phoneDisplay}</a>.
          </p>
        </div>
      </div>
    </>
  );
}
