import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { WhatsAppLink, WhatsAppMark } from "@/components/WhatsAppLink";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { loadFrame } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Careers",
  description:
    "Work at ARISE International School of Excellence, Salem: teaching from Pre KG to Grade 12, office, administration and transport roles, and internships.",
  path: "/careers",
  social: "about",
});

/** Each opens an email to the careers address with its subject already written. */
const roles = [
  { title: "Teaching", text: "Pre KG to Grade 12", tone: "blue" },
  { title: "Office, administration and transport", text: "The people who keep the school day running", tone: "burgundy" },
  { title: "Internships", text: "For people at the start of their working life", tone: "yellow" },
];

export default async function CareersPage() {
  const { reach } = await loadFrame();
  const mail = (role: string) => `mailto:${reach.careersEmail}?subject=${encodeURIComponent(`Application to ARISE: ${role}`)}`;
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Careers", path: "/careers" }]} />
      </div>
      <section className="wrap careers" aria-labelledby="careers-title">
        <Photo image={picture("ace-staff-on-stage")} sizes="(min-width: 64rem) 80vw, 100vw" className="careers-photo" priority />
        <div className="careers-slab on-dark">
          <h1 id="careers-title" className="title-1">
            Work at ARISE
          </h1>
          <p className="mt-3">
            Choose the kind of work. An email to the school opens with the subject written: attach your résumé, name the post, and
            send.
          </p>
        </div>
      </section>
      <section className="wrap section" aria-label="Kinds of work">
        <ul className="role-doors">
          {roles.map((role) => (
            <li key={role.title} data-tone={role.tone}>
              <a href={mail(role.title)}>
                <span className="role-name">{role.title}</span>
                <span>{role.text}</span>
                <span className="role-send">Email your résumé</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="careers-end">
          <p>
            Résumés go to <strong>{reach.careersEmail}</strong>. To ask which posts are open now, message the school.
          </p>
          <WhatsAppLink message="Hello, I would like to ask about working at ARISE." place="careers" className="btn btn-green">
            <WhatsAppMark />
            Ask on WhatsApp
          </WhatsAppLink>
        </div>
      </section>
    </>
  );
}
