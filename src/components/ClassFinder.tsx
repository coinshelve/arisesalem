"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { todayInIndia } from "@/lib/enquiry";
import { useHydrated } from "@/lib/useHydrated";

type Finding =
  | { state: "empty" }
  | { state: "invalid"; text: string }
  | { state: "found"; age: string; grade: string; title: string; note: string };

/** School years start in June. Offer the year now running (until October) and the next two. */
function schoolYears(today: string) {
  const [year, month] = today.split("-").map(Number);
  const upcoming = month >= 6 ? year + 1 : year;
  const years = [upcoming, upcoming + 1];
  if (month >= 6 && month <= 10) years.unshift(year);
  return years;
}

const yearLabel = (start: number) => `${start}–${String(start + 1).slice(2)}`;

/**
 * The handbook's rule: four or older on 31 May for LKG and six or older for Grade 1,
 * rising by a year for each class after that.
 */
function findClass(birth: string, start: number, today: string): Finding {
  const [by, bm, bd] = birth.split("-").map(Number);
  if (!by || !bm || !bd) return { state: "invalid", text: "Enter the date of birth in full." };
  if (birth > today) return { state: "invalid", text: "That date is in the future." };

  // 31 May is the last day of the month, so only the month decides whether a birthday has passed.
  const years = start - by - (bm > 5 ? 1 : 0);
  const months = (5 - bm + 12) % 12;
  if (years < 0) return { state: "invalid", text: `That date is after 31 May ${start}.` };

  const age = `On 31 May ${start} your child will be ${years} ${years === 1 ? "year" : "years"} and ${months} ${months === 1 ? "month" : "months"} old.`;
  const school = `for the ${yearLabel(start)} school year`;

  if (years < 3) {
    return {
      state: "found",
      age,
      grade: "Pre KG",
      title: "Below the usual starting age",
      note: `The youngest class is Pre KG. Ask the admissions office whether a place ${school} would suit your child.`,
    };
  }
  if (years === 3) {
    return {
      state: "found",
      age,
      grade: "Pre KG",
      title: "Pre KG",
      note: "A year below the LKG age. The handbook gives no age rule for Pre KG, so the admissions office will confirm.",
    };
  }
  if (years >= 18) {
    return { state: "invalid", text: `${age} That is older than the usual age for Grade 12.` };
  }

  const grade = years === 4 ? "LKG" : years === 5 ? "UKG" : `Grade ${years - 5}`;
  const note =
    years <= 5
      ? `There is no written test for LKG. Registration for kindergarten opens in the first week of November.`
      : years === 6
        ? "Registration for Grade 1 opens in the fourth week of November."
        : "A place depends on the entrance test and on a seat being free. A transfer certificate from the previous school is needed.";
  return { state: "found", age, grade, title: `${grade}, ${school}`, note };
}

/** Works out the matching class from a date of birth. Nothing leaves the device. */
export function ClassFinder({ compact = false }: { compact?: boolean }) {
  const hydrated = useHydrated();
  const id = useId();
  // The fields work only with JavaScript; until it runs they stay disabled and the rule is shown in words.
  const today = hydrated ? todayInIndia() : "";
  const years = hydrated ? schoolYears(today) : [];
  const [birth, setBirth] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const chosen = start ?? years[0] ?? 0;
  const finding: Finding = birth && hydrated ? findClass(birth, chosen, today) : { state: "empty" };

  return (
    <div className={compact ? "finder finder-compact" : "finder"}>
      <div className="finder-ask">
        <h3 className="finder-title">Which class would your child join?</h3>
        <p className="finder-intro">
          Enter a date of birth. The class is worked out on this device from the age rule in the school handbook.
        </p>
        <div className="finder-fields">
          <div className="field">
            <label htmlFor={`${id}-birth`}>Date of birth</label>
            <input
              id={`${id}-birth`}
              type="date"
              className="input"
              value={birth}
              min="2005-01-01"
              max={today || undefined}
              disabled={!hydrated}
              onChange={(event) => setBirth(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-year`}>School year</label>
            <select
              id={`${id}-year`}
              className="input"
              value={chosen}
              disabled={!hydrated}
              onChange={(event) => setStart(Number(event.target.value))}
            >
              {!hydrated && <option value={0}>The coming school year</option>}
              {years.map((year) => (
                <option key={year} value={year}>
                  {yearLabel(year)}, from June {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="finder-answer" aria-live="polite">
        {finding.state === "empty" && (
          <p className="finder-rule">
            LKG at four and Grade 1 at six, on or before 31 May, with a year more for each class after that.
          </p>
        )}
        {finding.state === "invalid" && <p className="finder-rule">{finding.text}</p>}
        {finding.state === "found" && (
          <div className="finder-found" key={finding.title}>
            <p className="finder-age">{finding.age}</p>
            <p className="finder-grade">{finding.title}</p>
            <p className="finder-note">{finding.note}</p>
            <p className="mt-5">
              <Link href={`/admissions/enquiry?grade=${encodeURIComponent(finding.grade)}`} className="link-arrow">
                Enquire about {finding.grade}
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
