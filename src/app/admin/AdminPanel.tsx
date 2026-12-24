"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { saveCampaignAction, type CampaignDraft, type SaveResult } from "./actions";
import {
  campaignLimits,
  classNames,
  plainDay,
  seatField,
  seatStateNames,
  seatStates,
  seatsAge,
  type Campaign,
  type CampaignErrors,
} from "@/lib/campaign";
import { useHydrated } from "@/lib/useHydrated";

const toDraft = (campaign: Campaign): CampaignDraft => ({
  open: campaign.open,
  notice: campaign.notice,
  lastDate: campaign.lastDate,
  lastDateLabel: campaign.lastDateLabel,
  seats: Object.fromEntries(
    classNames.map((name) => [name, { state: campaign.seats[name].state, left: campaign.seats[name].left === null ? "" : String(campaign.seats[name].left) }]),
  ),
  seatsChecked: false,
  offer: { ...campaign.offer },
  openDay: { ...campaign.openDay },
});

/** The order problems are listed in, which is the order of the form. */
const errorOrder = ["lastDate", ...classNames.map(seatField), "offerTitle", "offerUntil", "openDayDate"];

function Problem({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p className="error" id={`${id}-error`}>
      {text}
    </p>
  );
}

/**
 * The form of the admin panel. It holds what has been typed until it is saved; once saved, it
 * shows the campaign as the website now has it.
 */
export function AdminPanel({
  campaign,
  today,
  latest,
  canSave,
}: {
  /** The campaign as stored */
  campaign: Campaign;
  /** Today's date in India, and the latest day a date may be set to */
  today: string;
  latest: string;
  canSave: boolean;
}) {
  const hydrated = useHydrated();
  const [typed, setTyped] = useState<CampaignDraft | null>(null);
  const [result, setResult] = useState<SaveResult | null>(null);
  const [pending, startTransition] = useTransition();
  const outcome = useRef<HTMLDivElement>(null);

  const values = typed ?? toDraft(campaign);
  const errors: CampaignErrors = result?.status === "invalid" ? result.errors : {};
  const problems = errorOrder.filter((name) => errors[name]);
  const age = seatsAge(campaign, today);
  const anySeats = classNames.some((name) => values.seats[name].state || values.seats[name].left);

  // Whatever came back from saving is read out.
  useEffect(() => {
    if (result) outcome.current?.focus();
  }, [result]);

  function change(patch: Partial<CampaignDraft>) {
    setTyped({ ...values, ...patch });
    if (result?.status === "saved") setResult(null);
  }

  const changeSeat = (name: string, patch: Partial<{ state: string; left: string }>) =>
    change({ seats: { ...values.seats, [name]: { ...values.seats[name], ...patch } } });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const saved = await saveCampaignAction(values);
      setResult(saved);
      // The page has been redrawn with the saved campaign, so the form goes back to showing that.
      if (saved.status === "saved") setTyped(null);
    });
  }

  const describe = (id: string, hint?: string) => [errors[id] && `${id}-error`, hint].filter(Boolean).join(" ") || undefined;

  return (
    <form className="admin-form" noValidate onSubmit={onSubmit}>
      <fieldset className="admin-part">
        <legend>Admissions</legend>
        <label className="choice">
          <input type="checkbox" checked={values.open} onChange={(event) => change({ open: event.target.checked })} />
          <span>Admissions are open</span>
        </label>
        <p className="hint">
          Unticked, the Admissions page keeps its plain opening and shows no dates, seats, offer or open day.
        </p>
        <div className="field">
          <label htmlFor="notice">Notice</label>
          <input
            id="notice"
            className="input"
            maxLength={campaignLimits.notice}
            value={values.notice}
            onChange={(event) => change({ notice: event.target.value })}
            aria-describedby="notice-hint"
          />
          <p className="hint" id="notice-hint">
            One line under the opening, such as the day of an entrance assessment. Leave it empty for none.
          </p>
        </div>
      </fieldset>

      <fieldset className="admin-part">
        <legend>Last date to apply</legend>
        <div className="form-pair">
          <div className="field">
            <label htmlFor="lastDate">Last date</label>
            <div className="admin-date">
              <input
                id="lastDate"
                className="input"
                type="date"
                min={today}
                max={latest}
                value={values.lastDate}
                onChange={(event) => change({ lastDate: event.target.value })}
                aria-invalid={errors.lastDate ? true : undefined}
                aria-describedby={describe("lastDate", "lastDate-hint")}
              />
              <button type="button" className="btn btn-line" onClick={() => change({ lastDate: "" })} disabled={!values.lastDate}>
                Clear<span className="sr-only"> the last date</span>
              </button>
            </div>
            <Problem id="lastDate" text={errors.lastDate} />
          </div>
          <div className="field">
            <label htmlFor="lastDateLabel">Words above the date</label>
            <input
              id="lastDateLabel"
              className="input"
              maxLength={campaignLimits.lastDateLabel}
              value={values.lastDateLabel}
              onChange={(event) => change({ lastDateLabel: event.target.value })}
            />
          </div>
        </div>
        <p className="hint" id="lastDate-hint">
          The page counts the days down and takes the date off by itself the day after. With no date, it counts the weeks
          to the first day of school in June.
        </p>
      </fieldset>

      <fieldset className="admin-part">
        <legend>Seats by class</legend>
        <p className="hint">
          Give a status, a number of seats left, or both, for each class that has been counted. Leave the rest as
          &ldquo;Not shown&rdquo;.
        </p>
        <div className="admin-seats">
          <div className="admin-seat admin-seat-head" aria-hidden="true">
            <span>Class</span>
            <span>Status</span>
            <span>Seats left</span>
          </div>
          {classNames.map((name) => {
            const id = seatField(name);
            return (
              <div key={name} className="admin-seat-row">
                <div className="admin-seat">
                  <span className="admin-seat-name" id={`${id}-name`}>
                    {name}
                  </span>
                  <select
                    className="input"
                    id={id}
                    aria-label={`${name}: status`}
                    value={values.seats[name].state}
                    onChange={(event) => changeSeat(name, { state: event.target.value })}
                    aria-invalid={errors[id] ? true : undefined}
                    aria-describedby={describe(id)}
                  >
                    <option value="">Not shown</option>
                    {seatStates.map((state) => (
                      <option key={state} value={state}>
                        {seatStateNames[state]}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input"
                    inputMode="numeric"
                    maxLength={3}
                    aria-label={`${name}: seats left`}
                    value={values.seats[name].left}
                    onChange={(event) => changeSeat(name, { left: event.target.value })}
                    aria-invalid={errors[id] ? true : undefined}
                    aria-describedby={describe(id)}
                  />
                </div>
                <Problem id={id} text={errors[id]} />
              </div>
            );
          })}
        </div>
        <label className="choice">
          <input
            type="checkbox"
            checked={values.seatsChecked}
            onChange={(event) => change({ seatsChecked: event.target.checked })}
            disabled={!anySeats}
          />
          <span>These seats are right as of today</span>
        </label>
        <p className="hint">
          The page says which day the seats were counted, and takes them off after {campaignLimits.seatsFreshDays} days
          without a new count. Changing a number counts as a new count; tick the box to confirm them without a change.{" "}
          {campaign.seatsOn
            ? `Last counted on ${plainDay(campaign.seatsOn)}${age !== null && age > 0 ? `, ${age} ${age === 1 ? "day" : "days"} ago` : ""}.`
            : "Not counted yet."}
        </p>
      </fieldset>

      <fieldset className="admin-part">
        <legend>Fee offer</legend>
        <div className="field">
          <label htmlFor="offerTitle">Title</label>
          <input
            id="offerTitle"
            className="input"
            maxLength={campaignLimits.offerTitle}
            value={values.offer.title}
            onChange={(event) => change({ offer: { ...values.offer, title: event.target.value } })}
            aria-invalid={errors.offerTitle ? true : undefined}
            aria-describedby={describe("offerTitle", "offerTitle-hint")}
          />
          <p className="hint" id="offerTitle-hint">
            For example: Registration fee waived. Leave it empty for no offer.
          </p>
          <Problem id="offerTitle" text={errors.offerTitle} />
        </div>
        <div className="field">
          <label htmlFor="offerDetail">Who it is for, in a sentence</label>
          <textarea
            id="offerDetail"
            className="input admin-text"
            maxLength={campaignLimits.offerDetail}
            value={values.offer.detail}
            onChange={(event) => change({ offer: { ...values.offer, detail: event.target.value } })}
          />
        </div>
        <div className="field">
          <label htmlFor="offerUntil">Last day of the offer</label>
          <div className="admin-date">
            <input
              id="offerUntil"
              className="input"
              type="date"
              min={today}
              max={latest}
              value={values.offer.until}
              onChange={(event) => change({ offer: { ...values.offer, until: event.target.value } })}
              aria-invalid={errors.offerUntil ? true : undefined}
              aria-describedby={describe("offerUntil", "offerUntil-hint")}
            />
            <button
              type="button"
              className="btn btn-line"
              onClick={() => change({ offer: { ...values.offer, until: "" } })}
              disabled={!values.offer.until}
            >
              Clear<span className="sr-only"> the offer&apos;s last day</span>
            </button>
          </div>
          <p className="hint" id="offerUntil-hint">
            The offer comes off the page the day after. With no day, it stays until you remove it.
          </p>
          <Problem id="offerUntil" text={errors.offerUntil} />
        </div>
      </fieldset>

      <fieldset className="admin-part">
        <legend>Open day</legend>
        <div className="form-pair">
          <div className="field">
            <label htmlFor="openDayDate">Day</label>
            <div className="admin-date">
              <input
                id="openDayDate"
                className="input"
                type="date"
                min={today}
                max={latest}
                value={values.openDay.date}
                onChange={(event) => change({ openDay: { ...values.openDay, date: event.target.value } })}
                aria-invalid={errors.openDayDate ? true : undefined}
                aria-describedby={describe("openDayDate")}
              />
              <button
                type="button"
                className="btn btn-line"
                onClick={() => change({ openDay: { ...values.openDay, date: "" } })}
                disabled={!values.openDay.date}
              >
                Clear<span className="sr-only"> the open day</span>
              </button>
            </div>
            <Problem id="openDayDate" text={errors.openDayDate} />
          </div>
          <div className="field">
            <label htmlFor="openDayTime">Time</label>
            <input
              id="openDayTime"
              className="input"
              maxLength={campaignLimits.openDayTime}
              value={values.openDay.time}
              onChange={(event) => change({ openDay: { ...values.openDay, time: event.target.value } })}
              aria-describedby="openDayTime-hint"
            />
            <p className="hint" id="openDayTime-hint">
              For example: 10 am to 1 pm
            </p>
          </div>
        </div>
        <div className="field">
          <label htmlFor="openDayTitle">What it is called</label>
          <input
            id="openDayTitle"
            className="input"
            maxLength={campaignLimits.openDayTitle}
            value={values.openDay.title}
            onChange={(event) => change({ openDay: { ...values.openDay, title: event.target.value } })}
            aria-describedby="openDayTitle-hint"
          />
          <p className="hint" id="openDayTitle-hint">
            Left empty, the page calls it &ldquo;Open day&rdquo;.
          </p>
        </div>
        <div className="field">
          <label htmlFor="openDayDetail">What families will see, in a sentence</label>
          <textarea
            id="openDayDetail"
            className="input admin-text"
            maxLength={campaignLimits.openDayDetail}
            value={values.openDay.detail}
            onChange={(event) => change({ openDay: { ...values.openDay, detail: event.target.value } })}
          />
        </div>
      </fieldset>

      <div className="admin-save">
        <div className="admin-save-row">
          <button type="submit" className="btn btn-blue" disabled={!hydrated || !canSave || pending}>
            {pending ? "Saving" : "Save and publish"}
          </button>
          <p className="small admin-save-state">
            {!canSave ? "Saving is switched off: see the note at the top." : typed ? "Changes not saved yet." : "Nothing to save."}
          </p>
        </div>

        <div ref={outcome} tabIndex={-1} className="admin-outcome" aria-live="polite">
          {result?.status === "saved" && (
            <p className="notice notice-ok" data-result="saved">
              <strong>Saved.</strong> The Admissions page now shows this.
            </p>
          )}
          {result?.status === "invalid" && (
            <div className="notice notice-error" data-result="invalid">
              <p className="font-bold">
                Not saved. {problems.length === 1 ? "Please check one detail." : `Please check ${problems.length} details.`}
              </p>
              <ul className="mt-2">
                {problems.map((name) => (
                  <li key={name}>
                    <a
                      href={`#${name}`}
                      className="text-link inline-block py-0.5"
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(name)?.focus();
                      }}
                    >
                      {errors[name]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result?.status === "failed" && (
            <p className="notice notice-error" data-result="failed">
              <strong>Not saved.</strong> {result.message}
            </p>
          )}
          {result?.status === "signed-out" && (
            <p className="notice notice-error" data-result="signed-out">
              <strong>Not saved: your sign-in has ended.</strong> Open the admin panel in another tab and sign in there,
              then press Save here again. What you typed is still on this page.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
