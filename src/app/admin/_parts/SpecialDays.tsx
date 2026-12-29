"use client";

import { useState, useTransition, type FormEvent } from "react";
import { removeSpecialDayAction, saveSpecialDayAction } from "../_actions/notices";
import { Leaf } from "./bits";
import { DaySwitch } from "./DaySwitch";
import { TextField } from "./Field";
import { useSay } from "./Say";
import { dayParts, daysAwayText, daysBetween, isDay, longDay, shortDay } from "@/lib/campaign";
import { noticeLimits, type SpecialDay } from "@/lib/notices";
import type { Problems } from "@/lib/settings";

/** A special day with the next time it comes round, and the date the school calendar gives for one that moves. */
export type DayRow = { day: SpecialDay; next: string; suggested: string; own: boolean };

const blank = { name: "", date: "", yearly: true, greeting: "" };

/** The day of the week, and how near it is once that is worth saying. */
const whenOf = (day: string, today: string) => {
  const away = daysBetween(today, day);
  return away > 31 ? dayParts(day).weekday : `${dayParts(day).weekday}, ${daysAwayText(away)}`;
};

/** Greetings for the days a school marks: a switch for each, its date where that moves, and its words. */
export function SpecialDays({ rows, today }: { rows: DayRow[]; today: string }) {
  const say = useSay();
  const [open, setOpen] = useState("");
  const [draft, setDraft] = useState(blank);
  const [problems, setProblems] = useState<Problems>({});
  const [pending, start] = useTransition();

  function save(raw: Partial<SpecialDay>, said: (day: SpecialDay) => string) {
    start(async () => {
      const answer = await saveSpecialDayAction(raw).catch(() => null);
      if (answer?.status === "saved") {
        say(said(answer.day));
        setOpen("");
        setProblems({});
        return;
      }
      if (answer?.status === "invalid") return setProblems(answer.problems);
      say(answer?.status === "failed" ? answer.message : "Not saved. Reload the page and try again.", { bad: true });
    });
  }

  const begin = (id: string, values: Partial<typeof blank>) => {
    setDraft({ ...blank, ...values });
    setProblems({});
    setOpen(id);
  };
  const onChange = (row: DayRow) => (event: FormEvent) => {
    event.preventDefault();
    if (!row.day.yearly && draft.date && draft.date < today) return setProblems({ date: "That day has passed. Choose the next one." });
    save({ ...row.day, date: draft.date, greeting: draft.greeting }, () => `${row.day.name}: saved.`);
  };
  const onAdd = (event: FormEvent) => {
    event.preventDefault();
    if (draft.name.trim() && !isDay(draft.date)) return setProblems({ date: "Choose its date." });
    save({ name: draft.name, greeting: draft.greeting, on: true, ...(draft.yearly ? { yearly: draft.date.slice(5), date: "" } : { yearly: "", date: draft.date }) }, (day) => `${day.name}: added and switched on.`);
  };

  return (
    <>
      <ul className="days">
        {rows.map((row) => {
          const { day, next } = row;
          return (
            <li key={day.id} className="day" data-on={day.on ? "" : undefined}>
              {next ? <Leaf day={next} tone={day.on ? "yellow" : undefined} /> : <span className="leaf-none">No date</span>}
              <div>
                <h3>{day.name}</h3>
                {next && <p className="day-when">{whenOf(next, today)}</p>}
              </div>
              {next ? <DaySwitch day={day} date={next} /> : null}
              {open === day.id ? (
                <form className="day-form" onSubmit={onChange(row)} noValidate>
                  {!day.yearly && <TextField label="Its next date" type="date" min={today} value={draft.date} error={problems.date} onChange={(date) => setDraft({ ...draft, date })} />}
                  <TextField label="What the website says that day" value={draft.greeting} maxLength={noticeLimits.greeting} onChange={(greeting) => setDraft({ ...draft, greeting })} />
                  <div className="row">
                    <button type="submit" className="btn btn-green" disabled={pending}>
                      Save
                    </button>
                    <button type="button" className="btn btn-line" onClick={() => setOpen("")}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="day-tools">
                  <p>{day.greeting}</p>
                  {!next && row.suggested && (
                    <button
                      type="button"
                      className="step"
                      disabled={pending}
                      onClick={() => save({ ...day, date: row.suggested, on: true }, () => `${day.name}: the greeting shows on ${longDay(row.suggested)}.`)}
                    >
                      Use {shortDay(row.suggested)}, from the calendar
                    </button>
                  )}
                  <button type="button" className="text-button" onClick={() => begin(day.id, { date: next || row.suggested, greeting: day.greeting })}>
                    {next ? "Change" : "Set the date"}
                    <span className="sr-only">: {day.name}</span>
                  </button>
                  {row.own && (
                    <button
                      type="button"
                      className="text-button"
                      disabled={pending}
                      onClick={() =>
                        start(async () => {
                          const answer = await removeSpecialDayAction(day.id).catch(() => null);
                          if (answer?.status === "saved") say(`${day.name}: removed.`, { undo: () => save(day, () => `${day.name}: back again.`) });
                          else say("It could not be removed. Reload the page and try again.", { bad: true });
                        })
                      }
                    >
                      Remove<span className="sr-only">: {day.name}</span>
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {open === "own" ? (
        <form className="slab form own-day" onSubmit={onAdd} noValidate aria-labelledby="own-title">
          <h3 id="own-title">A day of our own</h3>
          <div className="form-pair">
            <TextField label="Name of the day" value={draft.name} maxLength={noticeLimits.name} placeholder="Founder's Day" error={problems.name} onChange={(name) => setDraft({ ...draft, name })} />
            <TextField label="Date" type="date" value={draft.date} error={problems.date} onChange={(date) => setDraft({ ...draft, date })} />
          </div>
          <label className="choice">
            <input type="checkbox" checked={draft.yearly} onChange={(event) => setDraft({ ...draft, yearly: event.target.checked })} />
            <span>On the same date every year</span>
          </label>
          <TextField label="What the website says that day" value={draft.greeting} maxLength={noticeLimits.greeting} placeholder="Happy Founder's Day from everyone at ARISE" onChange={(greeting) => setDraft({ ...draft, greeting })} />
          <div className="row">
            <button type="submit" className="btn btn-green" disabled={pending}>
              Add it
            </button>
            <button type="button" className="btn btn-line" onClick={() => setOpen("")}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="btn btn-line" onClick={() => begin("own", {})}>
          Add a day of our own
        </button>
      )}
    </>
  );
}
