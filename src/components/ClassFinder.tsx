"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import {
  admissionYear,
  birthMap,
  pinPosition,
  placeChild,
  schoolYearLabel,
  stageNames,
  type MapCell,
  type Placement,
} from "@/lib/classes";
import { todayInIndia } from "@/lib/enquiry";
import { reveal } from "@/lib/motion";
import { useHydrated } from "@/lib/useHydrated";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const dateText = (year: number, month: number, day: number) => longDate.format(new Date(Date.UTC(year, month - 1, day)));

const kindergartenRegistration = "Kindergarten registration opens in the first week of November.";

/** What the handbook says about joining each class. */
function noteFor(grade: string) {
  if (grade === "Pre KG") {
    return `${kindergartenRegistration} The handbook gives no age for Pre KG; three by 31 May follows the other classes, and the admissions office confirms it.`;
  }
  if (grade === "LKG") return `There is no written test for LKG. ${kindergartenRegistration}`;
  if (grade === "UKG") return kindergartenRegistration;
  if (grade === "Grade 1") return "Registration for Grade 1 opens in the fourth week of November.";
  return "Registration opens in the fourth week of November. A place depends on the entrance test and on a seat being free, and a transfer certificate from the previous school is needed.";
}

function Answer({ placement, start }: { placement: Placement | null; start: number }) {
  if (!placement) {
    return (
      <p className="finder-rule">
        The class goes by age on 31 May: four for LKG and six for Grade 1, the handbook says, and a year more for each
        class after that.
      </p>
    );
  }
  if (placement.state === "invalid") return <p className="finder-rule">{placement.text}</p>;

  const born = `Born ${dateText(placement.year, placement.month, placement.day)}`;
  const enquire = `/admissions/enquiry?grade=${encodeURIComponent(placement.grade)}`;

  if (placement.state === "older") {
    return (
      <div className="finder-found" key="older">
        <p className="finder-age">{born}</p>
        <p className="finder-grade">Past Grade 12</p>
        <p className="finder-note">
          By 31 May {start} your child will be 18 or older, beyond the age for Grade 12 in the {schoolYearLabel(start)}{" "}
          school year.
        </p>
        <p className="mt-5">
          <Link href="/admissions/enquiry" className="link-arrow">
            Ask the admissions office
          </Link>
        </p>
      </div>
    );
  }

  const younger = placement.state === "younger";
  const turnsThree = dateText(placement.year + 3, placement.month, placement.day);
  return (
    <div className="finder-found" key={`${placement.grade}-${placement.start}`}>
      <p className="finder-age">{born}</p>
      <p className="finder-grade">
        {placement.grade}
        <span className="finder-from"> from June {placement.start}</span>
      </p>
      <p className="finder-when">
        {younger
          ? `Pre KG takes children who are three by 31 May, and your child turns three on ${turnsThree}. That makes June ${placement.start} the first start, in the ${schoolYearLabel(placement.start)} school year.`
          : `In the ${schoolYearLabel(placement.start)} school year.`}
      </p>
      <p className="finder-note">{noteFor(placement.grade)}</p>
      <p className="mt-5">
        <Link href={enquire} className="link-arrow">
          Enquire about {placement.grade}
        </Link>
      </p>
    </div>
  );
}

function Cell({ cell, pin }: { cell: MapCell; pin: number | null }) {
  const stage = cell.kind === "class" ? cell.stage : cell.kind;
  return (
    <td
      data-stage={stage}
      data-match={pin === null ? undefined : ""}
      data-pin={pin !== null && pin < 0.5 ? "start" : undefined}
    >
      {cell.label}
      {pin !== null && <span className="map-pin" style={{ "--at": pin } as CSSProperties} aria-hidden="true" />}
    </td>
  );
}

/**
 * Which class a child would join, two ways. The birth-year map shows every class at once for
 * the coming school year: each birth year splits at 31 May into the two classes it feeds. A
 * date of birth, if given, is placed on the map and answered in words. The date is worked out
 * on this page and never sent anywhere.
 *
 * `startYear` is the school year worked out when the page was built; once the page runs it is
 * worked out again from today's date in India, so a page built in October is right in November.
 */
export function ClassFinder({ startYear }: { startYear: number }) {
  const hydrated = useHydrated();
  const id = useId();
  const today = hydrated ? todayInIndia() : "";
  const start = hydrated ? admissionYear(today) : startYear;
  const [birth, setBirth] = useState("");
  const placement = birth && hydrated ? placeChild(birth, start, today) : null;
  const placed = placement && placement.state !== "invalid" ? placement : null;
  const pinHalf = placed ? (placed.month <= 5 ? "early" : "late") : null;
  const pin = placed ? pinPosition(placed.month, placed.day) : 0;
  const rows = birthMap(start);

  return (
    <div className="finder">
      <div className="finder-ask">
        <h3 className="finder-title">Which class would your child join?</h3>
        <p className="finder-intro">
          Classes go by age on 31 May, so each birth year splits in two: children born from January to May are a class
          ahead of those born from June to December.
        </p>
        <div className="field finder-field">
          <label htmlFor={`${id}-birth`}>Date of birth</label>
          <input
            id={`${id}-birth`}
            type="date"
            className="input"
            value={birth}
            min="2000-01-01"
            max={today || undefined}
            disabled={!hydrated}
            aria-describedby={`${id}-private`}
            onChange={(event) => setBirth(event.target.value)}
          />
          <p className="finder-private" id={`${id}-private`}>
            Worked out on this page. The date is not sent anywhere.
          </p>
        </div>
        <div className="finder-answer" aria-live="polite">
          <Answer placement={placement} start={start} />
        </div>
      </div>

      <div className="finder-map">
        <table className="birth-map">
          <caption>
            Classes from June {start}, the {schoolYearLabel(start)} school year
          </caption>
          <colgroup>
            <col className="map-year-col" />
            <col className="map-early-col" />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Born in</th>
              <th scope="col">January to May</th>
              <th scope="col">June to December</th>
            </tr>
          </thead>
          <tbody {...reveal("map")}>
            {rows.map((row, index) => {
              const here = placed?.year === row.year;
              return (
                <tr key={row.year} style={{ "--i": index } as CSSProperties} data-match={here ? "" : undefined}>
                  <th scope="row">{row.year}</th>
                  <Cell cell={row.early} pin={here && pinHalf === "early" ? pin : null} />
                  <Cell cell={row.late} pin={here && pinHalf === "late" ? pin : null} />
                </tr>
              );
            })}
          </tbody>
        </table>
        <ul className="map-key" aria-label="Stages">
          {stageNames.map((stage) => (
            <li key={stage.key} data-stage={stage.key}>
              <span className="map-swatch" aria-hidden="true" />
              {stage.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
