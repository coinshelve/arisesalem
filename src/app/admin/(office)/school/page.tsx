import type { Metadata } from "next";
import { PageHead } from "../../_parts/bits";
import { ContactForm } from "../../_parts/ContactForm";
import { PeopleEditor } from "../../_parts/PeopleEditor";
import { ResultsEditor } from "../../_parts/ResultsEditor";
import { TestEnquiry } from "../../_parts/TestEnquiry";
import { requireAdmin } from "@/lib/admin-auth";
import { deliveryPlaces, deliveryRoutes } from "@/lib/deliver";
import { freshSettings } from "@/lib/site";

export const metadata: Metadata = { title: "The school" };

const joined = (list: string[]) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : (list[0] ?? ""));

/** What seldom changes: how to reach the school, who leads it, its results, and where enquiries go. */
export default async function SchoolDeskPage() {
  await requireAdmin("/admin/school");
  const settings = await freshSettings();
  const routes = deliveryRoutes();
  const places = deliveryPlaces();
  const ways = [
    { name: "The enquiry book", on: routes.book, text: routes.book ? "Every enquiry is kept in this panel, under Enquiries." : "Not working: the panel has nowhere to keep them." },
    {
      name: "Email",
      on: routes.email,
      text: routes.email ? `Every enquiry is emailed to ${joined(places.email)}.` : "Not set up. It needs RESEND_API_KEY and ENQUIRY_EMAIL_TO in the website's Vercel settings.",
    },
    {
      name: "WhatsApp to the school",
      on: routes.whatsapp,
      text: routes.whatsapp
        ? `Every enquiry from the Submit button goes to ${joined(places.whatsapp)}.`
        : "Not set up. It needs a WhatsApp Business account with Meta: the steps are in docs/whatsapp.md. The parents' own WhatsApp button works without it.",
    },
    {
      name: "Google Sheet",
      on: routes.webhook,
      text: routes.webhook ? `Every enquiry is also sent to ${places.webhook}.` : "Not set up. The steps are in docs/google-sheet.md, if the school wants one.",
    },
  ];

  return (
    <>
      <PageHead title="The school" line="What is saved here changes on every page of the website at once." />
      <nav className="jumps" aria-label="On this page">
        <a href="#contact">Phone, email and hours</a>
        <a href="#people">People</a>
        <a href="#results">Board results</a>
        <a href="#connections">Connections</a>
      </nav>
      <div className="parts">
        <ContactForm contact={settings.contact} />
        <PeopleEditor people={settings.people} />
        <ResultsEditor results={settings.results} />
        <section id="connections" className="slab part" aria-labelledby="connections-title">
          <div className="part-head">
            <h2 id="connections-title">Where enquiries go</h2>
          </div>
          <ul className="ways">
            {ways.map((way) => (
              <li key={way.name} data-on={way.on ? "" : undefined}>
                <span className="way-state">{way.on ? "On" : "Off"}</span>
                <div>
                  <h3>{way.name}</h3>
                  <p>{way.text}</p>
                </div>
              </li>
            ))}
          </ul>
          {(routes.email || routes.webhook || routes.whatsapp) && <TestEnquiry />}
          <p className="hint">Passwords and keys are never typed here. They are kept in Vercel, as is the password of this panel: changing ADMIN_PASSWORD there signs everyone out.</p>
        </section>
      </div>
    </>
  );
}
