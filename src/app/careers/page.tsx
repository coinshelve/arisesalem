import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Photo } from "@/components/Photo";
import { school, whatsappLink } from "@/content/school";
import { external } from "@/lib/links";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Careers",
  description:
    "Work at ARISE International School of Excellence, Salem: teaching from Pre KG to Grade 12, office, administration and transport roles, and internships.",
  path: "/careers",
  social: "about",
});

const roles = [
  { title: "Teaching", text: "Posts from Pre KG to Grade 12." },
  { title: "Office, administration and transport", text: "The people who keep the school day running." },
  { title: "Internships", text: "Openings for people at the start of their working life." },
];

export default function CareersPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Careers", path: "/careers" }]} />
      </div>

      <header className="wrap open-side section-tight">
        <div className="open-lead">
          <h1 className="title-1">Work at ARISE</h1>
          <p className="lead">
            Send your résumé to the careers address, with the post you are interested in. Ask which posts are open now.
          </p>
          <div className="actions mt-2">
            <a href={`mailto:${school.careersEmail}`} className="btn btn-blue">
              Email {school.careersEmail}
            </a>
            <a
              href={whatsappLink("Hello, I would like to ask about working at ARISE.")}
              className="btn btn-line"
              {...external}
            >
              Ask on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <Photo image={picture("ace-staff-on-stage")} sizes="(min-width: 64rem) 55vw, 100vw" className="ratio-3x2" priority />
      </header>

      <section className="section wrap columns" aria-labelledby="roles-title">
        <h2 id="roles-title" className="title-2">
          Kinds of work
        </h2>
        <dl className="index-list">
          {roles.map((role) => (
            <div key={role.title}>
              <dt className="title-3 font-serif">{role.title}</dt>
              <dd className="mt-1">{role.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
