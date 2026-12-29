"use client";

import { useState, type FormEvent } from "react";
import { saveResultsAction } from "../_actions/school";
import { TextField } from "./Field";
import { PartSave } from "./PartSave";
import { useSay } from "./Say";
import { useLeaveWarning, useSave } from "./useSave";
import { passPercent, settingsLimits, type Result } from "@/lib/settings";

type Row = { key: string; exam: Result["exam"]; year: string; registered: string; passed: string };
const exams: Result["exam"][] = ["Class 10", "Class 12"];

const toRow = (result: Result, index: number): Row => ({
  key: `s${index}`,
  exam: result.exam,
  year: result.year,
  registered: result.registered === null ? "" : String(result.registered),
  passed: result.passed === null ? "" : String(result.passed),
});
const number = (text: string) => (text.trim() ? Number(text) : null);
const digits = (text: string) => text.replace(/\D/g, "").slice(0, 4);

/** Every year of the two board examinations. The pages that show a result follow the newest. */
export function ResultsEditor({ results }: { results: Result[] }) {
  const say = useSay();
  const [typed, setTyped] = useState<Row[] | null>(null);
  const { saving, result, problems, clear, save } = useSave(saveResultsAction);
  const stored = results.map(toRow);
  const rows = typed ?? stored;
  const plain = (list: Row[]) => list.map(({ exam, year, registered, passed }) => ({ exam, year, registered: number(registered), passed: number(passed) }));
  const unsaved = JSON.stringify(plain(rows)) !== JSON.stringify(plain(stored));
  useLeaveWarning(unsaved);

  const change = (next: Row[]) => {
    setTyped(next);
    if (result) clear();
  };
  const patch = (key: string, values: Partial<Row>) => change(rows.map((row) => (row.key === key ? { ...row, ...values } : row)));

  const latest = Math.max(...rows.map((row) => Number(row.year.slice(-4)) || 0));
  const next = `March ${latest + 1}`;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save(plain(rows), () => {
      setTyped(null);
      say("Saved. The website shows the new results.");
    });
  }

  return (
    <form id="results" className="slab part" aria-labelledby="results-title" onSubmit={onSubmit} noValidate>
      <div className="part-head">
        <h2 id="results-title">Board results</h2>
        <a href="/about#results" className="more-link" target="_blank" rel="noopener">
          On the website<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p className="hint">Give the numbers exactly as filed with CBSE: the percentage works itself out. Leave both boxes empty for a year nobody sat the examination.</p>
      <button
        type="button"
        className="btn btn-blue justify-self-start"
        disabled={rows.length + exams.length > settingsLimits.results}
        onClick={() => change([...exams.map((exam) => ({ key: `n${exam}${next}`, exam, year: next, registered: "", passed: "" })), ...rows])}
      >
        Add {next}
      </button>
      <div className="exams">
        {exams.map((exam) => (
          <fieldset key={exam} className="exam">
            <legend>{exam}</legend>
            {rows.map((row, index) =>
              row.exam === exam ? (
                <div key={row.key} className="exam-year" role="group" aria-label={`${exam}, ${row.year}`}>
                  <TextField label="Month and year" value={row.year} maxLength={20} onChange={(year) => patch(row.key, { year })} />
                  <TextField label="Registered" inputMode="numeric" value={row.registered} onChange={(registered) => patch(row.key, { registered: digits(registered) })} />
                  <TextField label="Passed" inputMode="numeric" value={row.passed} onChange={(passed) => patch(row.key, { passed: digits(passed) })} />
                  <p className="exam-percent">{passPercent({ exam, year: row.year, registered: number(row.registered), passed: number(row.passed) }) ?? "None"}</p>
                  <button type="button" className="text-button" onClick={() => change(rows.filter((entry) => entry.key !== row.key))}>
                    Remove
                    <span className="sr-only">
                      : {exam}, {row.year}
                    </span>
                  </button>
                  {problems[`result-${index}`] && <p className="error">{problems[`result-${index}`]}</p>}
                </div>
              ) : null,
            )}
          </fieldset>
        ))}
      </div>
      <PartSave
        saving={saving}
        unsaved={unsaved}
        result={result}
        onUndo={() => {
          setTyped(null);
          clear();
        }}
      />
    </form>
  );
}
