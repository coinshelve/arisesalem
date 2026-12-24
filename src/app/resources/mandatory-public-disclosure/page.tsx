import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClickToLoad } from "@/components/ClickToLoad";
import { DocumentList } from "@/components/DocumentList";
import {
  academicDocuments,
  classTenResults,
  classTwelveResults,
  documents,
  facultyDocument,
  generalInformation,
  infrastructure,
  inspectionVideos,
  staff,
  type BoardResult,
} from "@/content/disclosure";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Mandatory Public Disclosure",
  description:
    "CBSE mandatory public disclosure of ARISE International School of Excellence, Salem (affiliation 1931587): documents, results, staff and infrastructure.",
  path: "/resources/mandatory-public-disclosure",
});

const parts = [
  ["general", "A. General information"],
  ["documents", "B. Documents and information"],
  ["results", "C. Results and academics"],
  ["staff", "D. Staff"],
  ["infrastructure", "E. Infrastructure"],
];

function Results({ caption, rows }: { caption: string; rows: BoardResult[] }) {
  return (
    <div className="table-scroll">
      <table className="table">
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
              <td>{row.passPercent ?? "NIL"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Facts({ caption, rows }: { caption: string; rows: Array<[string, string]> }) {
  return (
    <div className="table-scroll">
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row" className="w-2/5 font-normal text-muted">
                {label}
              </th>
              <td className="font-semibold">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DisclosurePage() {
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

      <div className="wrap section-tight">
        <h1 className="title-1">Mandatory Public Disclosure</h1>
        <p className="lead mt-4">Information the school publishes as required by CBSE.</p>

        <nav aria-label="Parts of the disclosure" className="mt-8">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {parts.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-link inline-block py-1">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-14 grid max-w-[60rem] grid-cols-[minmax(0,1fr)] gap-16">
          <section id="general" aria-labelledby="general-title">
            <h2 id="general-title" className="title-2 mb-5">
              A. General information
            </h2>
            <Facts caption="General information" rows={generalInformation} />
          </section>

          <section id="documents" aria-labelledby="documents-title">
            <h2 id="documents-title" className="title-2 mb-5">
              B. Documents and information
            </h2>
            <DocumentList documents={documents} />
          </section>

          <section id="results" aria-labelledby="results-title">
            <h2 id="results-title" className="title-2 mb-5">
              C. Results and academics
            </h2>
            <DocumentList documents={academicDocuments} />
            <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10">
              <Results caption="Class X board examination results" rows={classTenResults} />
              <Results caption="Class XII board examination results" rows={classTwelveResults} />
            </div>
          </section>

          <section id="staff" aria-labelledby="staff-title">
            <h2 id="staff-title" className="title-2 mb-5">
              D. Staff (teaching)
            </h2>
            <Facts
              caption="Teaching staff"
              rows={[
                ["Principal", String(staff.principal)],
                [
                  "Total number of teachers",
                  `${staff.totalTeachers} (${staff.breakdown.map(([role, count]) => `${role} ${count}`).join(", ")})`,
                ],
                ["Teacher to section ratio", staff.teacherSectionRatio],
                ["Special educators", String(staff.specialEducators)],
                ["Counsellor and wellness teacher", String(staff.counsellors)],
              ]}
            />
            <div className="mt-6">
              <DocumentList documents={[facultyDocument]} />
            </div>
          </section>

          <section id="infrastructure" aria-labelledby="infrastructure-title">
            <h2 id="infrastructure-title" className="title-2 mb-5">
              E. School infrastructure
            </h2>
            <Facts caption="School infrastructure" rows={infrastructure} />
            <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
              {inspectionVideos.map((video) => (
                <ClickToLoad
                  key={video.id}
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                  title={video.title}
                  action="Play video"
                  fallbackHref={`https://www.youtube.com/watch?v=${video.id}`}
                  fallbackLabel="This video on YouTube"
                  note="Nothing loads from YouTube until the video starts."
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
