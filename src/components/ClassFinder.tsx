"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { admissionYear, classLadder, placeChild, schoolYearLabel, stageNames, type Placement } from "@/lib/classes";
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

function Answer({ placement, start, seats }: { placement: Placement | null; start: number; seats?: string }) {
  if (!placement) {
    return (
      <p className="finder-rule">
        The class goes by age on 31 May: four for LKG and six for Grade 1, the handbook says, and a year more for each class after
        that.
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
          By 31 May {start} your child will be 18 or older, beyond the age for Grade 12 in the {schoolYearLabel(start)} school
          year.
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
      {seats && <p className="finder-seats">{seats}</p>}
      <p className="finder-note">{noteFor(placement.grade)}</p>
      <p className="mt-5">
        <Link href={enquire} className="link-arrow">
          Enquire about {placement.grade}
        </Link>
      </p>
    </div>
  );
}

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const monthOf = (year: number, month: number) => monthYear.format(new Date(Date.UTC(year, month - 1, 1)));

/**
 * Which class a child would join. A parent enters the date of birth and the answer says the class
 * and the June it starts. Below it every class stands on a staircase, Pre KG at the bottom, each step
 * saying the age on 31 May and the birth dates it takes; the child's step is lifted and flagged.
 * The date is worked out on this page and never sent anywhere.
 *
 * The school year is not fixed: it is worked out from today's date in India once the page runs
 * (the new year starts in November), and a parent can choose a later year. `startYear` is only the
 * year the page was built in, shown until then.
 *
 * `seats`, on the Admissions page, is what the admissions office last counted for each class
 * (src/lib/campaign.ts). The answer then says how the child's class stands, for the coming year only.
 */
export function ClassFinder({
  startYear,
  seats,
}: {
  startYear: number;
  /** A sentence for each class the office has counted, such as "6 seats left, as counted on 24 December 2026." */
  seats?: Record<string, string>;
}) {
  const hydrated = useHydrated();
  const id = useId();
  const today = hydrated ? todayInIndia() : "";
  const current = hydrated ? admissionYear(today) : startYear;
  const [birth, setBirth] = useState("");
  const [picked, setPicked] = useState<number | null>(null);
  const start = picked ?? current;
  const placement = birth && hydrated ? placeChild(birth, start, today) : null;
  const matched = placement?.state === "class" ? placement.grade : null;
  const steps = classLadder(start);
  const years = [current, current + 1, current + 2, current + 3];

  function onBirth(value: string) {
    setBirth(value);
    if (!value || !hydrated) return;
    // A child too young for the chosen year moves the finder on to the year they can start.
    const found = placeChild(value, start, today);
    if (found.state === "younger") setPicked(found.start);
  }

  return (
    <div className="finder">
      <div className="finder-ask">
        <h3 className="finder-title">Which class would your child join?</h3>
        <p className="finder-intro">
          Classes go by age on 31 May: each class takes the children born in the twelve months from June to May. Enter a date of
          birth to see where your child stands.
        </p>
        <div className="finder-controls">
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
              onChange={(event) => onBirth(event.target.value)}
            />
            <p className="finder-private" id={`${id}-private`}>
              Worked out on this page. The date is not sent anywhere.
            </p>
          </div>
          <fieldset className="field finder-years">
            <legend>School year starting in June</legend>
            <div className="chip-row">
              {years.map((year) => (
                <label key={year} className="chip">
                  <input
                    type="radio"
                    name={`${id}-year`}
                    value={year}
                    checked={start === year}
                    disabled={!hydrated}
                    onChange={() => setPicked(year)}
                  />
                  <span>{year}</span>
                </label>
              ))}
            </div>
            <p className="finder-private">
              Set from today&apos;s date, and it moves on by itself each November. Choose another year to look ahead.
            </p>
          </fieldset>
        </div>
      </div>

      <div className="finder-answer" aria-live="polite">
        <Answer
          placement={placement}
          start={start}
          seats={placement?.state === "class" && start === current ? seats?.[placement.grade] : undefined}
        />
      </div>

      <div className="finder-ladder">
        <p className="ladder-caption" id={`${id}-ladder`}>
          Every class for the {schoolYearLabel(start)} school year, from June {start}, with the birth dates it takes
        </p>
        <ol className="ladder" aria-labelledby={`${id}-ladder`} {...reveal("map")}>
          {steps.map((step, index) => {
            const here = matched === step.grade;
            return (
              <li
                key={step.grade}
                data-stage={step.stage}
                data-match={here ? "" : undefined}
                style={{ "--n": index } as CSSProperties}
              >
                {here && <span className="step-flag">Your child</span>}
                <span className="step-class">{step.grade}</span>
                <span className="step-age">Age {step.age}</span>
                <span className="step-born">
                  <span className="sr-only">
                    Born from 1 June {step.bornFrom} to 31 May {step.bornTo}
                  </span>
                  <span aria-hidden="true">{monthOf(step.bornFrom, 6)}</span>
                  <span aria-hidden="true">{monthOf(step.bornTo, 5)}</span>
                </span>
              </li>
            );
          })}
        </ol>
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
