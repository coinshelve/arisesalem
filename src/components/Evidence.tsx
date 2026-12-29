import Link from "next/link";
import type { ReactNode } from "react";
import { academicDocuments, documents, encodeFile } from "@/content/disclosure";
import { school } from "@/content/school";
import { newTabFor } from "@/lib/links";
import { reveal } from "@/lib/motion";
import { passPercent, type Result } from "@/lib/settings";

/** The CBSE directory of affiliated schools, where the affiliation number can be looked up. */
const cbseDirectory = "https://saras.cbse.gov.in/saras/AffiliatedList/ListOfSchdirReport";

/** The address of a disclosure document, by its reference (B1, C5 and so on). */
function documentHref(ref: string) {
  const document = [...documents, ...academicDocuments].find((entry) => entry.ref === ref);
  if (!document) throw new Error(`Disclosure document ${ref} is missing from src/content/disclosure.ts.`);
  return encodeFile(document.file);
}

/** Opens in a new tab; an address on another site is also marked nofollow. */
function NewTabLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="link-arrow" {...newTabFor(href)}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Up to this many students each is drawn as a block; a larger year is one bar. */
const drawnOneByOne = 160;

/**
 * The school's CBSE affiliation, and its board results: every student who registered is one
 * block, solid if they passed. A year with no candidates is left out.
 */
export function Evidence({ results }: { results: Result[] }) {
  const sat = results.filter((result) => result.registered !== null && result.passed !== null);
  return (
    <div className="evidence">
      <div className="affiliation on-dark" {...reveal("rise")}>
        <p>CBSE affiliation number</p>
        <p className="affiliation-number">{school.affiliationNumber}</p>
        <p>Affiliated to CBSE, New Delhi, up to senior secondary level, from 1 April 2024 to 31 March 2029.</p>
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
        <ul className="passes">
          {sat.map((result) => {
            const registered = result.registered as number;
            const passed = result.passed as number;
            return (
              <li key={`${result.exam} ${result.year}`}>
                <p className="pass-figure">{passPercent(result)}</p>
                <p className="pass-name">
                  <strong>
                    {result.exam}, {result.year}
                  </strong>
                  {passed} of {registered} students passed
                </p>
                <span className="pass-blocks" aria-hidden="true">
                  {registered <= drawnOneByOne ? (
                    Array.from({ length: registered }, (_, index) => <i key={index} data-passed={index < passed ? "" : undefined} />)
                  ) : (
                    <b style={{ inlineSize: `${(passed / registered) * 100}%` }} />
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="pass-key">Each block is a student.</p>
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
