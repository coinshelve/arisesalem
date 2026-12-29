import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClickToLoad } from "@/components/ClickToLoad";
import { DocumentList } from "@/components/DocumentList";
import { Photo } from "@/components/Photo";
import { academicDocuments, documents, facultyDocument, generalInformation, infrastructure, inspectionVideos, staff } from "@/content/disclosure";
import { leadership } from "@/content/people";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";
import { passPercent, type Result } from "@/lib/settings";
import { loadFrame } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Mandatory Public Disclosure",
  description:
    "CBSE mandatory public disclosure of ARISE International School of Excellence, Salem (affiliation 1931587): documents, results, staff and infrastructure.",
  path: "/resources/mandatory-public-disclosure",
});

const parts = [
  ["general", "A. General information"],
  ["documents", "B. Documents"],
  ["results", "C. Results and academics"],
  ["staff", "D. Staff"],
  ["infrastructure", "E. Infrastructure"],
];

type Fact = { label: string; value: string; size?: string };

/** dense: short values, two to a line on a phone. */
function Facts({ rows, dense = false }: { rows: Fact[]; dense?: boolean }) {
  return (
    <dl className="cells" data-dense={dense ? "" : undefined}>
      {rows.map(({ label, value, size }) => (
        <div key={label} data-wide={size === "wide" ? "" : undefined}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Marks({ caption, rows }: { caption: string; rows: Result[] }) {
  return (
    <table className="marks">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Year</th>
          <th scope="col">Registered</th>
          <th scope="col">Passed</th>
          <th scope="col">Pass percentage</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.year}>
            <th scope="row">{row.year}</th>
            <td>{row.registered ?? "NIL"}</td>
            <td>{row.passed ?? "NIL"}</td>
            <td>{passPercent(row) ?? "NIL"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const isPrincipal = ({ role }: { role: string }) => role.trim().toLowerCase() === "principal";

export default async function DisclosurePage() {
  const { settings } = await loadFrame();
  const principal = settings.people.find(isPrincipal) ?? leadership.find(isPrincipal) ?? leadership[0];
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs
          trail={[
            { name: "Resources", path: "/resources" },
            { name: "Mandatory Public Disclosure", path: "/resources/mandatory-public-disclosure" },
          ]}
        />
      </div>

      <header className="wrap section-tight">
        <div className="line-head">
          <h1 className="title-1">Mandatory Public Disclosure</h1>
          <p>What the CBSE asks every affiliated school to publish, in its order.</p>
        </div>
        <nav aria-label="Parts of the disclosure">
          <ul className="file-tabs">
            {parts.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id="general" className="section on-mist" aria-labelledby="general-title">
        <div className="wrap">
          <h2 id="general-title" className="title-2">
            A. General information
          </h2>
          <Facts rows={generalInformation({ principal, email: settings.contact.officeEmail, phones: settings.contact.officePhones })} />
        </div>
      </section>

      <section id="documents" className="section on-white" aria-labelledby="documents-title">
        <div className="wrap">
          <h2 id="documents-title" className="title-2">
            B. Documents and information
          </h2>
          <DocumentList documents={documents} />
        </div>
      </section>

      <section id="results" className="section on-mist" aria-labelledby="results-title">
        <div className="wrap">
          <h2 id="results-title" className="title-2">
            C. Results and academics
          </h2>
          <div className="marks-pair">
            <Marks caption="Class X board examination" rows={settings.results.filter(({ exam }) => exam === "Class 10")} />
            <Marks caption="Class XII board examination" rows={settings.results.filter(({ exam }) => exam === "Class 12")} />
          </div>
          <DocumentList documents={academicDocuments} />
        </div>
      </section>

      <section id="staff" className="section on-white" aria-labelledby="staff-title">
        <div className="wrap">
          <h2 id="staff-title" className="title-2">
            D. Staff (teaching)
          </h2>
          <Facts
            dense
            rows={[
              {
                label: "Total number of teachers",
                value: `${staff.totalTeachers} (${staff.breakdown.map(([role, count]) => `${role} ${count}`).join(", ")})`,
                size: "wide",
              },
              { label: "Principal", value: String(staff.principal) },
              { label: "Teacher to section ratio", value: staff.teacherSectionRatio },
              { label: "Special educators", value: String(staff.specialEducators) },
              { label: "Counsellor and wellness teacher", value: String(staff.counsellors) },
            ]}
          />
          <DocumentList documents={[facultyDocument]} />
        </div>
      </section>

      <section id="infrastructure" className="section on-mist" aria-labelledby="infrastructure-title">
        <div className="wrap">
          <h2 id="infrastructure-title" className="title-2">
            E. School infrastructure
          </h2>
          <Facts dense rows={infrastructure.map(([label, value]) => ({ label, value }))} />
          <div className="inspection-films">
            {inspectionVideos.map((video) => (
              <ClickToLoad
                key={video.id}
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                title={video.title}
                action="Play video"
                fallbackHref={`https://www.youtube.com/watch?v=${video.id}`}
                fallbackLabel="On YouTube"
                poster={<Photo image={picture(video.poster)} sizes="(min-width: 52rem) 40vw, 100vw" reveal={false} />}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
