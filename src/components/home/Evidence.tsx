import Link from "next/link";
import type { ReactNode } from "react";
import {
  academicDocuments,
  classTenResults,
  classTwelveResults,
  documents,
  encodeFile,
  type BoardResult,
} from "@/content/disclosure";
import { school } from "@/content/school";
import { newTabFor } from "@/lib/links";
import { reveal } from "@/lib/motion";

/** The CBSE directory of affiliated schools, where the affiliation number can be looked up. */
const cbseDirectory = "https://saras.cbse.gov.in/saras/AffiliatedList/ListOfSchdirReport";

/** The address of a disclosure document, by its reference (B1, C5 and so on). */
function documentHref(ref: string) {
  const document = [...documents, ...academicDocuments].find((entry) => entry.ref === ref);
  if (!document) throw new Error(`Disclosure document ${ref} is missing from src/content/disclosure.ts.`);
  return encodeFile(document.file);
}

/** Board results as filed; a year with no candidates (NIL) is left out here. */
const results: Array<{ exam: string; result: BoardResult }> = [
  ...classTenResults.map((result) => ({ exam: "Class 10", result })),
  ...classTwelveResults.map((result) => ({ exam: "Class 12", result })),
].filter(({ result }) => result.registered !== null && result.passed !== null);

/** Opens in a new tab; an address on another site is also marked nofollow. */
function NewTabLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="link-arrow" {...newTabFor(href)}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** The school's CBSE affiliation and board results, from its mandatory public disclosure. */
export function Evidence() {
  return (
    <div className="evidence">
      <div className="affiliation" {...reveal("rise")}>
        <p className="evidence-label">CBSE affiliation number</p>
        <p className="affiliation-number">{school.affiliationNumber}</p>
        <p className="affiliation-text">
          Affiliated to CBSE, New Delhi, up to senior secondary level, from 1 April 2024 to 31 March 2029.
        </p>
        <ul className="evidence-links">
          <li>
            <NewTabLink href={documentHref("B1")}>The affiliation letter (PDF)</NewTabLink>
          </li>
          <li>
            <NewTabLink href={cbseDirectory}>Check the number on the CBSE directory</NewTabLink>
          </li>
        </ul>
      </div>

      <div className="board-results" {...reveal("rise")}>
        <div className="table-scroll">
          <table className="table results-table">
            <caption className="evidence-label">Board examination results</caption>
            <thead>
              <tr>
                <th scope="col">Examination</th>
                <th scope="col">Registered</th>
                <th scope="col">Passed</th>
              </tr>
            </thead>
            <tbody>
              {results.map(({ exam, result }) => (
                <tr key={`${exam} ${result.year}`}>
                  <th scope="row">
                    {exam}, {result.year}
                  </th>
                  <td>{result.registered}</td>
                  <td>{result.passed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="evidence-links">
          <li>
            <NewTabLink href={documentHref("C5")}>The results as filed (PDF)</NewTabLink>
          </li>
          <li>
            <Link href="/resources/mandatory-public-disclosure" className="link-arrow">
              Every document in the public disclosure
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
