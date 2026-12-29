"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { deleteCalendarAction, saveCalendarAction } from "../_actions/calendar";
import { SelectField, TextField } from "./Field";
import { SaveBar } from "./SaveBar";
import { useSay } from "./Say";
import { useLeaveWarning, useSave } from "./useSave";
import { monthName, yearKinds, yearLabel, type SchoolYear, type YearKind } from "@/content/year";
import { calendarLimits, carryOver, monthsOf, readPasted, type CalendarRow, type WaitingDay } from "@/lib/calendar";
import { dayParts, isDay } from "@/lib/campaign";

/** One entry while it is worked on. The day is kept as typed, with its month beside it, so the year never has to be typed. */
type Row = { key: string; kind: YearKind; what: string; month: string; day: string; to: string; week: boolean; last: string };

const two = (value: string) => value.trim().padStart(2, "0");
const dateOf = (row: Row) => (row.day.trim() ? `${row.month}-${two(row.day)}` : "");
const lastOf = (row: Row) => (row.day.trim() && row.to.trim() ? `${row.month}-${two(row.to)}` : "");

const toSend = (row: Row): CalendarRow => ({
  kind: row.kind,
  what: row.what,
  on: dateOf(row),
  until: lastOf(row),
  last: row.last,
  ...(row.week && row.day.trim() && { week: Math.ceil(Number(row.day) / 7) }),
});

function fromSent(sent: CalendarRow, key: string, months: string[]): Row {
  // Without a date yet, the entry waits in the month it fell in last year.
  const lastMonth = months.find((month) => sent.last?.includes(monthName(month))) ?? months[0];
  return {
    key,
    kind: sent.kind,
    what: sent.what,
    month: sent.on ? sent.on.slice(0, 7) : lastMonth,
    day: sent.on ? String(Number(sent.on.slice(8))) : "",
    to: sent.until ? String(Number(sent.until.slice(8))) : "",
    week: Boolean(sent.week),
    last: sent.last ?? "",
  };
}

const rowsOf = (year: SchoolYear, waiting: WaitingDay[], months: string[]) => [
  ...year.months.flatMap((month) => month.days).map((day, index) => fromSent({ ...day, until: day.until ?? "" }, `s${index}`, months)),
  ...waiting.map((entry, index) => fromSent({ ...entry, on: "", until: "" }, `w${index}`, months)),
];

/** "Tuesday", or "Tuesday to Saturday": so a parent–teacher meeting on a Sunday is seen before parents see it. */
function weekdayOf(row: Row) {
  const [on, until] = [dateOf(row), lastOf(row)];
  if (!isDay(on)) return "";
  const first = dayParts(on).weekday;
  return isDay(until) && until > on ? `${first} to ${dayParts(until).weekday}` : first;
}
const onSunday = (row: Row) => row.kind !== "holiday" && isDay(dateOf(row)) && dayParts(dateOf(row)).weekday === "Sunday";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const counted = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** Day, month and, for something that lasts, its last day. Typing "14" is enough: the month is there and the year is known. */
function DayBoxes({ row, months, span, onChange }: { row: Row; months: string[]; span: boolean; onChange: (patch: Partial<Row>) => void }) {
  const digits = (value: string) => value.replace(/\D/g, "").slice(0, 2);
  return (
    <div className="day-boxes" role="group" aria-label={`Date: ${row.what || "new entry"}`}>
      <input className="input" data-box="day" inputMode="numeric" autoComplete="off" placeholder="Day" aria-label="Day" value={row.day} onChange={(event) => onChange({ day: digits(event.target.value) })} />
      {span && (
        <>
          <span>to</span>
          <input className="input" inputMode="numeric" autoComplete="off" placeholder="Day" aria-label="Last day, if it lasts longer" value={row.to} onChange={(event) => onChange({ to: digits(event.target.value) })} />
        </>
      )}
      <select className="input" aria-label="Month" value={row.month} onChange={(event) => onChange({ month: event.target.value })}>
        {months.map((month) => (
          <option key={month} value={month}>
            {monthName(month)}
          </option>
        ))}
      </select>
    </div>
  );
}

/** One school year: brought over from last year, pasted from a list, or typed; as a draft until it is published. */
export function CalendarEditor({
  startYear,
  saved,
  published,
  stored,
  original,
  previous,
}: {
  startYear: number;
  /** The calendar as it stands, from the panel or from the website's own files */
  saved: { year: SchoolYear; waiting: WaitingDay[] } | null;
  published: boolean;
  /** Whether it was saved in the panel, so there is something to delete */
  stored: boolean;
  /** Whether the website's own files have this year, which then shows whenever the panel's is not there */
  original: boolean;
  /** The calendar of the year before, or the latest there is, to start from */
  previous: SchoolYear | null;
}) {
  const say = useSay();
  const router = useRouter();
  const label = yearLabel(startYear);
  const months = monthsOf(startYear);
  const savedRows = saved ? rowsOf(saved.year, saved.waiting, months) : [];
  const savedNotes = (saved?.year.notes ?? []).join("\n");
  const [typed, setTyped] = useState<Row[] | null>(null);
  const [typedNotes, setTypedNotes] = useState<string | null>(null);
  const [open, setOpen] = useState("");
  /** The entry whose date is being typed. It stays where it is until the date is left, then goes to its month. */
  const [dating, setDating] = useState("");
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState("");
  const [read, setRead] = useState("");
  const [sure, setSure] = useState(false);
  const next = useRef(0);
  const board = useRef<HTMLDivElement>(null);
  const wanted = useRef("");
  const { saving, result, problems, clear, save } = useSave(saveCalendarAction);
  const removal = useSave(deleteCalendarAction);

  const rows = typed ?? savedRows;
  const notes = typedNotes ?? savedNotes;
  const unsaved = JSON.stringify(rows.map(toSend)) !== JSON.stringify(savedRows.map(toSend)) || notes !== savedNotes;
  useLeaveWarning(unsaved);

  // A row opened or added is where the typing goes next.
  useEffect(() => {
    if (!wanted.current) return;
    board.current?.querySelector<HTMLElement>(`[data-row="${wanted.current}"] input`)?.focus();
    wanted.current = "";
  });

  const newKey = () => `n${(next.current += 1)}`;
  const change = (patch: Row[]) => {
    setTyped(patch);
    if (result) clear();
  };
  const patchRow = (key: string, patch: Partial<Row>) => change(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const openRow = (key: string) => {
    wanted.current = key;
    setOpen(key);
  };

  /** Entries without a day, or without words, that were opened and left empty are not kept. */
  const tidy = (list: Row[]) => list.filter((row) => row.what.trim() || row.day.trim());

  function add(month: string) {
    const key = newKey();
    change([...tidy(rows), { key, kind: "event", what: "", month, day: "", to: "", week: false, last: "" }]);
    openRow(key);
  }

  function remove(row: Row) {
    const before = rows;
    change(rows.filter((entry) => entry.key !== row.key));
    setOpen("");
    if (row.what.trim()) say(`${row.what}: taken out.`, { undo: () => setTyped(before) });
  }

  function finish(row: Row) {
    setOpen("");
    change(tidy(rows));
    if (row.key.startsWith("n") && row.day.trim() && row.what.trim()) return true;
    return false;
  }

  /** Enter closes an entry; after a new one it opens the next, so a page of dates can be typed without the mouse. */
  const onEnter = (row: Row) => (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      finish(row);
    }
    if (event.key !== "Enter" || (event.target as HTMLElement).tagName === "BUTTON") return;
    event.preventDefault();
    if (finish(row)) add(row.month);
  };

  function readList() {
    const { rows: found, unread } = readPasted(text, startYear);
    const list = [...rows];
    let added = 0;
    let filled = 0;
    for (const entry of found) {
      if (list.some((row) => dateOf(row) === entry.on && same(row.what, entry.what))) continue;
      // An entry brought over from last year takes its new date from the list.
      const waiting = list.findIndex((row) => !row.day.trim() && same(row.what, entry.what));
      const fresh = fromSent(entry, newKey(), months);
      if (waiting >= 0) {
        list[waiting] = { ...list[waiting], month: fresh.month, day: fresh.day, to: fresh.to };
        filled += 1;
      } else {
        list.push(fresh);
        added += 1;
      }
    }
    change(list);
    setText(unread.join("\n"));
    const done = [added > 0 && `${counted(added, "entry", "entries")} added`, filled > 0 && `${counted(filled, "date")} filled in`].filter(Boolean).join(", ") || "Nothing new was found";
    setRead(unread.length > 0 ? `${done}. ${unread.length === 1 ? "The line left here has" : `The ${unread.length} lines left here have`} no date that could be read. Put the date first, then press the button again.` : `${done}.`);
    if (unread.length === 0) {
      setPasting(false);
      say(`${done}. Look the months over, then save.`);
    }
  }

  const send = (publish: boolean) =>
    save({ startYear, rows: tidy(rows).map(toSend), pdf: saved?.year.pdf ?? "", notes: notes.split("\n"), published: publish }, () => {
      setTyped(null);
      setTypedNotes(null);
      setOpen("");
      say(publish ? `Published. The website has the ${label} calendar.` : "Draft saved. Only the office can see it.");
    });

  // A problem names its row by place; the first one is opened so it can be put right.
  const sent = tidy(rows);
  const problemOf = (row: Row) => problems[`row-${sent.findIndex((entry) => entry.key === row.key)}`];
  const wrong = Object.keys(problems).length;
  const seen = useRef(result);
  useEffect(() => {
    if (seen.current === result) return;
    seen.current = result;
    if (result?.status === "invalid") window.setTimeout(() => board.current?.querySelector(".error")?.scrollIntoView({ block: "center" }), 60);
  }, [result]);

  const toDate = rows.filter((row) => row.key !== open && row.what.trim() && (!row.day.trim() || row.key === dating));
  const inMonth = (month: string) =>
    rows
      .filter((row) => row.month === month && (row.key === open || (row.day.trim() && row.key !== dating)))
      .sort((a, b) => Number(a.key === open && !a.day) - Number(b.key === open && !b.day) || Number(a.day) - Number(b.day) || a.what.localeCompare(b.what));

  const pasteBox = (
    <div className="paste">
      <TextField
        label="One entry to a line, from WhatsApp, Word or a spreadsheet"
        rows={7}
        value={text}
        onChange={(value) => {
          setText(value);
          setRead("");
        }}
        placeholder={`15 August Independence Day\n7 to 11 July Periodic Assessment 1\n19/07/${startYear} Parent–teacher meeting`}
      />
      {read && (
        <p className="paste-read" role="status">
          {read}
        </p>
      )}
      <div className="row">
        <button type="button" className="btn btn-blue" disabled={!text.trim()} onClick={readList}>
          Read the dates
        </button>
        {rows.length > 0 && (
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setPasting(false);
              setText("");
              setRead("");
            }}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );

  const boxes = (row: Row) => (
    <div className="cal-open" data-row={row.key} data-kind={row.kind} onKeyDown={onEnter(row)}>
      <div className="cal-date">
        <DayBoxes row={row} months={months} span onChange={(patch) => patchRow(row.key, patch)} />
        <span className="cal-weekday" data-sunday={onSunday(row) ? "" : undefined}>
          {weekdayOf(row)}
        </span>
      </div>
      <TextField label="What happens" value={row.what} maxLength={calendarLimits.what} onChange={(what) => patchRow(row.key, { what })} />
      <SelectField label="Kind of day" value={row.kind} onChange={(kind) => patchRow(row.key, { kind: kind as YearKind })}>
        {yearKinds.map((entry) => (
          <option key={entry.kind} value={entry.kind}>
            {entry.label}
          </option>
        ))}
      </SelectField>
      <label className="choice">
        <input type="checkbox" checked={row.week} onChange={(event) => patchRow(row.key, { week: event.target.checked })} />
        <span>Only the week is fixed so far{row.week && row.day ? `: parents see “Week ${Math.ceil(Number(row.day) / 7)}”` : ""}</span>
      </label>
      {problemOf(row) && <p className="error">{problemOf(row)}</p>}
      <div className="row">
        <button type="button" className="btn btn-blue" onClick={() => finish(row)}>
          Done
        </button>
        <button type="button" className="btn btn-line" onClick={() => remove(row)}>
          Take out
        </button>
      </div>
    </div>
  );

  const state = saving
    ? "Saving"
    : unsaved
      ? "Not saved yet"
      : published
        ? "On the website"
        : saved
          ? "Draft: only the office sees it"
          : "Nothing in it yet";

  return (
    <div className="cal" ref={board}>
      {rows.length === 0 ? (
        <div className="cal-starts">
          {previous && (
            <section className="cal-start" aria-labelledby="over-title">
              <h2 id="over-title">Start from {yearLabel(previous.startYear)}</h2>
              <p>
                All {carryOver(previous, startYear).length} entries come across with their names. Days that never move, such as 15 August, keep their date. For the rest you type the new one.
              </p>
              <button
                type="button"
                className="btn btn-blue"
                onClick={() => {
                  change(carryOver(previous, startYear).map((row) => fromSent(row, newKey(), months)));
                  if (!notes.trim()) setTypedNotes(previous.notes.join("\n"));
                }}
              >
                Bring them across
              </button>
            </section>
          )}
          <section className="slab" aria-labelledby="paste-title">
            <h2 id="paste-title">Paste a list</h2>
            {pasteBox}
          </section>
        </div>
      ) : (
        <>
          <ul className="cal-key" aria-label="Entries of each kind">
            {yearKinds.map((entry) => (
              <li key={entry.kind} data-kind={entry.kind}>
                <span className="cal-chip">{rows.filter((row) => row.kind === entry.kind).length}</span>
                {entry.label}
              </li>
            ))}
          </ul>
          {pasting ? (
            <section className="slab" aria-labelledby="paste-title">
              <h2 id="paste-title">Paste a list</h2>
              {pasteBox}
            </section>
          ) : (
            <button type="button" className="btn btn-line cal-more" onClick={() => setPasting(true)}>
              Paste more dates
            </button>
          )}
        </>
      )}

      {toDate.length > 0 && (
        <section className="slab cal-waiting" aria-labelledby="waiting-title">
          <h2 id="waiting-title">{counted(toDate.length, "date")} still to fill in</h2>
          <p className="hint">Type each new day; Enter goes on to the next. Entries without a date stay here and are never shown on the website.</p>
          <ul>
            {toDate.map((row) => (
              <li key={row.key} data-kind={row.kind} data-row={row.key}>
                <div>
                  <button type="button" className="cal-name" onClick={() => openRow(row.key)}>
                    {row.what}
                    <span className="sr-only">: change the words or the kind</span>
                  </button>
                  {row.last && <span className="cal-last">Last year: {row.last}</span>}
                </div>
                <div
                  onFocus={() => setDating(row.key)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setDating("");
                  }}
                  onKeyDown={(event) => {
                    // Enter moves on to the next date, as Tab does.
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    const list = [...(board.current?.querySelectorAll<HTMLInputElement>('.cal-waiting [data-box="day"]') ?? [])];
                    const at = list.findIndex((box) => event.currentTarget.contains(box));
                    if (list[at + 1]) list[at + 1].focus();
                    else (event.target as HTMLElement).blur();
                  }}
                >
                  <DayBoxes row={row} months={months} span={/ to /.test(row.last)} onChange={(patch) => patchRow(row.key, patch)} />
                  {weekdayOf(row) && (
                    <span className="cal-weekday" data-sunday={onSunday(row) ? "" : undefined}>
                      {weekdayOf(row)}
                    </span>
                  )}
                </div>
                <button type="button" className="text-button" onClick={() => remove(row)}>
                  Leave out<span className="sr-only"> this year: {row.what}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ol className="cal-months">
        {months.map((month) => (
          <li key={month} className="cal-month">
            <h2>
              {monthName(month)} <span>{month.slice(0, 4)}</span>
            </h2>
            <ul>
              {inMonth(month).map((row) => (
                <li key={row.key}>
                  {row.key === open ? (
                    boxes(row)
                  ) : (
                    <>
                      <button type="button" className="cal-row" data-kind={row.kind} onClick={() => openRow(row.key)}>
                        <span className="cal-chip">
                          {row.week ? `Week ${Math.ceil(Number(row.day) / 7)}` : row.day}
                          {row.to && !row.week && `–${row.to}`}
                        </span>
                        <span className="cal-what">{row.what || "No words yet"}</span>
                        <span className="cal-weekday" data-sunday={onSunday(row) ? "" : undefined}>
                          {!row.week && isDay(dateOf(row)) && dayParts(dateOf(row)).weekday.slice(0, 3)}
                        </span>
                        <span className="sr-only">, change</span>
                      </button>
                      {problemOf(row) && <p className="error">{problemOf(row)}</p>}
                    </>
                  )}
                </li>
              ))}
            </ul>
            <button type="button" className="text-button" onClick={() => add(month)}>
              Add a day<span className="sr-only"> in {monthName(month)}</span>
            </button>
          </li>
        ))}
      </ol>

      <section className="slab cal-foot" aria-labelledby="notes-title">
        <h2 id="notes-title">Under the calendar</h2>
        <TextField label="Rules every family should know, one to a line" optional rows={3} value={notes} placeholder="Promotion to the next class needs 85% attendance across the year." onChange={setTypedNotes} />
        {(stored || (published && !original)) && (
          <div className="row">
            {published && !original && (
              <button type="button" className="btn btn-line" disabled={saving} onClick={() => send(false)}>
                Take it off the website
              </button>
            )}
            {stored &&
              (sure ? (
                <>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={removal.saving}
                    onClick={() =>
                      removal.save(startYear, () => {
                        setTyped(null);
                        setTypedNotes(null);
                        say(original ? `The ${label} calendar is as it was first published.` : `The ${label} calendar is deleted.`);
                        router.push("/admin/calendar");
                      })
                    }
                  >
                    {original ? "Yes, undo every change made here" : `Yes, delete all of ${label}`}
                  </button>
                  <button type="button" className="btn btn-line" onClick={() => setSure(false)}>
                    Keep it
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-line" onClick={() => setSure(true)}>
                  {original ? "Go back to the calendar as first published" : "Delete this calendar"}
                </button>
              ))}
          </div>
        )}
        {removal.result?.status === "failed" && <p className="error">{removal.result.message}</p>}
      </section>

      <SaveBar
        state={state}
        tone={unsaved ? "unsaved" : saved ? undefined : "new"}
        problem={
          result?.status === "failed"
            ? result.message
            : result?.status === "signed-out"
              ? "Your sign-in has ended. Sign in again in another tab, then press Save here."
              : problems.rows || (wrong > 0 ? (wrong === 1 ? "One entry needs a look." : `${wrong} entries need a look.`) : undefined)
        }
      >
        {published ? (
          <button type="button" className="btn btn-green" disabled={saving || !unsaved} onClick={() => send(true)}>
            Save changes
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-line" disabled={saving || !unsaved} onClick={() => send(false)}>
              Save draft
            </button>
            <button type="button" className="btn btn-green" disabled={saving || rows.length === 0} onClick={() => send(true)}>
              Publish
            </button>
          </>
        )}
      </SaveBar>
    </div>
  );
}
