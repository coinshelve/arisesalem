import { Breadcrumbs } from "@/components/Breadcrumbs";
import { canDeliver } from "@/lib/deliver";
import { pageMetadata } from "@/lib/seo";
import { loadFrame } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy",
  description:
    "What the ARISE Salem website does with the details you give it: the enquiry and visit form, WhatsApp links, maps and videos, and photographs.",
  path: "/privacy",
});

const canSend = canDeliver();

export default async function PrivacyPage() {
  const { reach } = await loadFrame();
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Privacy", path: "/privacy" }]} />
      </div>

      <div className="wrap section-tight">
        <h1 className="title-1">Privacy</h1>
        <div className="prose mt-8">
          <p>This page describes what happens to details you give through this website.</p>

          <h2>The enquiry and visit form</h2>
          <p>
            The form asks for the grade, a parent&apos;s name and a phone number. An email address is optional. It does not ask for
            your child&apos;s name or date of birth.
          </p>
          {canSend ? (
            <>
              <p>
                Whichever button you press, Submit or WhatsApp, the school receives those details: in a private list that only its
                staff can open, and as a message to the school&apos;s own inbox or WhatsApp. They are used to call or message you
                about admission, and for nothing else.
              </p>
              <p>
                The WhatsApp button also opens WhatsApp with the same details written in a message, for you to send. WhatsApp
                handles that message under its own privacy policy.
              </p>
              <p>
                The school keeps an enquiry while it is of use for admission. To have yours corrected or deleted sooner, write to{" "}
                <a href={`mailto:${reach.office.email}`}>{reach.office.email}</a>.
              </p>
            </>
          ) : (
            <p>
              The website does not store or send these details. It places them in a WhatsApp message that you send yourself. Opening
              WhatsApp passes the message text to WhatsApp, which handles it under its own privacy policy.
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
            you choose to send, where you can see it before you send it, so the school knows which advertisement you saw. It
            is not a cookie, and it goes nowhere unless you send it.
          </p>

          <h2>Cookies and tracking</h2>
          <p>
            The website sets no cookies for visitors and uses no analytics or advertising trackers. Google Maps and
            YouTube, once they load, may set their own (see below). The one cookie the website itself sets is for school
            staff, when they sign in to the pages where the website is looked after.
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
            <a href={`mailto:${reach.email}`}>{reach.email}</a>.
          </p>

          <h2>Questions</h2>
          <p>
            For anything about your details, write to <a href={`mailto:${reach.office.email}`}>{reach.office.email}</a>{" "}
            or call{" "}
            <a href={reach.phone.href}>{reach.phone.display}</a>.
          </p>
        </div>
      </div>
    </>
  );
}
