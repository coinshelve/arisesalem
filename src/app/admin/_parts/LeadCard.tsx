"use client";

import { useState, useTransition, type FormEvent } from "react";
import { changeLeadAction, deleteLeadsAction } from "../_actions/leads";
import type { Saved } from "../_actions/saving";
import { useSay } from "./Say";
import { dayParts, longDay, shortDay } from "@/lib/campaign";
import { clockOn, leadLimits, leadStatusNames, nextSteps, type Lead, type LeadChange, type LeadStatus } from "@/lib/leads";
import { external } from "@/lib/links";
import { whenText } from "@/lib/office";
import { replyTo } from "@/lib/replies";
import { dialled, whatsappLink } from "@/lib/settings";
import { useMinute } from "@/lib/useMinute";

/** What a page knows that every card on it needs. */
export type DeskFacts = {
  today: string;
  /** The moment the page was drawn, until the reader's own clock takes over */
  now: number;
  /** The next day the office works after today */
  nextDay: string;
  /** Office hours in words */
  hours: string;
};

const refusal = (answer: Saved) =>
  answer.status === "signed-out"
    ? "Not saved: your sign-in has ended. Reload the page to sign in again."
    : answer.status === "failed"
      ? answer.message
      : "Not saved.";
const unreachable: Saved = { status: "failed", message: "Not saved: the website could not be reached. Check your connection and try again." };

/** Where an enquiry stands, with the day that goes with it: "Visiting today", "No answer, ring again on 4 January". */
function standing(lead: Lead, today: string) {
  const day = lead.next && `${dayParts(lead.next).weekday}, ${shortDay(lead.next)}`;
  if (lead.status === "visit") {
    if (!day) return "Visit booked, no day set";
    return lead.next === today ? "Visiting today" : lead.next < today ? `Visit was on ${day}` : `Visiting on ${day}`;
  }
  const name = leadStatusNames[lead.status];
  return day ? `${name}, ring again ${lead.next <= today ? "today" : `on ${day}`}` : name;
}

/**
 * One parent, as a call sheet: how long is left of the promised hour, two buttons that reach them,
 * and one press for how it went. The next step for each answer is chosen here, so the office
 * never has to fill in a form after a call.
 */
export function LeadCard({ lead, due, facts }: { lead: Lead; due: number; facts: DeskFacts }) {
  const now = useMinute() ?? facts.now;
  const say = useSay();
  const [pending, start] = useTransition();
  const [booking, setBooking] = useState(false);
  const [open, setOpen] = useState(false);
  const [visitDay, setVisitDay] = useState("");
  const waiting = lead.status === "new";
  const clock = clockOn(due, now);
  const number = dialled(lead.phone);

  function change(next: LeadChange, said: string) {
    const before: LeadChange = { status: lead.status, note: lead.note, next: lead.next };
    start(async () => {
      const answer = await changeLeadAction(lead.id, next).catch(() => unreachable);
      if (answer.status !== "saved") return say(refusal(answer), { bad: true });
      setBooking(false);
      say(said, {
        undo: () => {
          void changeLeadAction(lead.id, before)
            .catch(() => unreachable)
            .then((back) => say(back.status === "saved" ? `${lead.parentName}: put back as before.` : refusal(back), { bad: back.status !== "saved" }));
        },
      });
    });
  }

  function step(to: LeadStatus) {
    const name = lead.parentName;
    if (to === "visit") return setBooking(!booking);
    if (to === "tried") {
      // The first time, again later today; after that, on the next working day.
      return waiting
        ? change({ status: "tried", next: facts.today }, `${name}: no answer. On today's list to ring again.`)
        : change({ status: "tried", next: facts.nextDay }, `${name}: still no answer. Moved to ${longDay(facts.nextDay)}.`);
    }
    return change({ status: to, next: "" }, `${name}: ${leadStatusNames[to].toLowerCase()}.`);
  }

  function onBook(event: FormEvent) {
    event.preventDefault();
    if (visitDay) change({ status: "visit", next: visitDay }, `${lead.parentName}: visit booked for ${longDay(visitDay)}.`);
  }

  const title = `lead-${lead.id}`;
  return (
    <article className="call" data-tone={waiting ? clock.tone : undefined} aria-labelledby={title} aria-busy={pending}>
      <div className="call-sheet">
        {waiting ? (
          <p className="call-band">
            <span className="call-used" style={{ width: `${Math.round(clock.used * 100)}%` }} aria-hidden="true" />
            <strong>{clock.text}</strong>
          </p>
        ) : (
          <p className="call-band" data-status={lead.status}>
            <strong>{standing(lead, facts.today)}</strong>
          </p>
        )}

        <div className="call-who">
          <h3 id={title}>{lead.parentName}</h3>
          <p className="call-what">
            {lead.grade}
            {lead.kind === "visit" && ", asked to visit"}
          </p>
          <p className="call-when">
            {lead.via === "whatsapp" ? "Chose WhatsApp at" : "Sent at"} {whenText(Date.parse(lead.again || lead.at), now)}
            {lead.times > 1 && `, ${lead.times} times`}
          </p>
          {lead.note && <p className="call-note">{lead.note}</p>}
        </div>

        <div className="call-reach">
          <a href={`tel:+${number}`} className="btn btn-blue">
            <span>
              Call<span className="call-number"> {lead.phone}</span>
            </span>
          </a>
          <a href={whatsappLink(number, replyTo(lead, { time: facts.hours }))} className="btn btn-green" {...external}>
            WhatsApp
            <span className="sr-only"> {lead.parentName} (opens in a new tab, with a message written)</span>
          </a>
        </div>

        <div className="call-steps" role="group" aria-label={`What came of it: ${lead.parentName}`}>
          {nextSteps[lead.status].map(({ to, label }) => (
            <button key={label} type="button" className="step" data-to={to} disabled={pending} aria-expanded={to === "visit" ? booking : undefined} onClick={() => step(to)}>
              {label}
            </button>
          ))}
        </div>

        {booking && (
          <form className="call-book" onSubmit={onBook}>
            <label htmlFor={`${title}-day`}>Which day are they coming?</label>
            <input id={`${title}-day`} type="date" className="input" required min={facts.today} value={visitDay} onChange={(event) => setVisitDay(event.target.value)} />
            <button type="submit" className="btn btn-blue" disabled={pending || !visitDay}>
              Save the visit
            </button>
          </form>
        )}

        <button type="button" className="call-more" aria-expanded={open} aria-controls={`${title}-details`} onClick={() => setOpen(!open)}>
          Notes and details<span className="sr-only"> for {lead.parentName}</span>
        </button>
        <div id={`${title}-details`} className="call-details" hidden={!open}>
          {open && <LeadDetails lead={lead} today={facts.today} pending={pending} onSave={change} />}
        </div>
      </div>
    </article>
  );
}

function LeadDetails({ lead, today, pending, onSave }: { lead: Lead; today: string; pending: boolean; onSave: (change: LeadChange, said: string) => void }) {
  const say = useSay();
  const [note, setNote] = useState(lead.note);
  const [next, setNext] = useState(lead.next);
  const [sure, setSure] = useState(false);
  const [deleting, start] = useTransition();
  const id = `lead-${lead.id}`;

  const facts: Array<[string, string]> = [
    ["Email", lead.email || "Not given"],
    ["Page", lead.page || "Not known"],
    ["Advertisement", lead.ref || "None"],
  ];

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave({ note, next }, `${lead.parentName}: notes saved.`);
        }}
      >
        <div className="field">
          <label htmlFor={`${id}-note`}>Notes for the office</label>
          <textarea id={`${id}-note`} className="input" rows={3} maxLength={leadLimits.note} value={note} onChange={(event) => setNote(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-next`}>{lead.status === "visit" ? "Day of the visit" : "Ring again on"}</label>
          <input id={`${id}-next`} type="date" className="input" min={today} value={next} onChange={(event) => setNext(event.target.value)} />
        </div>
        <button type="submit" className="btn btn-line" disabled={pending || (note === lead.note && next === lead.next)}>
          Save notes
        </button>
      </form>

      <dl className="call-facts">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{name === "Email" && lead.email ? <a href={`mailto:${lead.email}`}>{value}</a> : value}</dd>
          </div>
        ))}
      </dl>

      {sure ? (
        <p className="call-sure">
          Delete {lead.parentName} for good?{" "}
          <button
            type="button"
            className="text-button"
            disabled={deleting}
            onClick={() =>
              start(async () => {
                const answer = await deleteLeadsAction([lead.id]).catch(() => unreachable);
                say(answer.status === "saved" ? `${lead.parentName}: deleted.` : refusal(answer), { bad: answer.status !== "saved" });
              })
            }
          >
            Yes, delete
          </button>{" "}
          <button type="button" className="text-button" onClick={() => setSure(false)}>
            Keep
          </button>
        </p>
      ) : (
        <button type="button" className="text-button call-delete" onClick={() => setSure(true)}>
          Delete this enquiry
        </button>
      )}
    </>
  );
}
