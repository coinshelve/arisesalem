"use client";

import { useRef, useState, type FormEvent } from "react";
import { savePeopleAction } from "../_actions/school";
import { TextField } from "./Field";
import { PartSave } from "./PartSave";
import { PhotoPicker } from "./PhotoPicker";
import { useSay } from "./Say";
import { useLeaveWarning, useSave } from "./useSave";
import { DrawnFigure } from "@/components/DrawnFigure";
import { settingsLimits, uploadSmallHref, type Person } from "@/lib/settings";

/** The people on the About page: their portraits, names and order. */
export function PeopleEditor({ people }: { people: Person[] }) {
  const say = useSay();
  const [typed, setTyped] = useState<Person[] | null>(null);
  const [picking, setPicking] = useState("");
  const { saving, result, problems, clear, save } = useSave(savePeopleAction);
  const added = useRef(0);
  const list = typed ?? people;
  const unsaved = JSON.stringify(list) !== JSON.stringify(people);
  useLeaveWarning(unsaved);

  const change = (next: Person[]) => {
    setTyped(next);
    if (result) clear();
  };
  const patch = (id: string, values: Partial<Person>) => change(list.map((person) => (person.id === id ? { ...person, ...values } : person)));
  const move = (index: number, by: number) => {
    const next = [...list];
    const [person] = next.splice(index, 1);
    next.splice(index + by, 0, person);
    change(next);
  };

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save(list, () => {
      setTyped(null);
      say("Saved. The About page shows them now.");
    });
  }

  return (
    <form id="people" className="slab part" aria-labelledby="people-title" onSubmit={onSubmit} noValidate>
      <div className="part-head">
        <h2 id="people-title">The people who lead the school</h2>
        <a href="/about#leadership" className="more-link" target="_blank" rel="noopener">
          On the website<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p className="hint">Head and shoulders, taken upright, look best. Until there is a photo, a drawn figure stands in its place.</p>
      <ul className="people">
        {list.map((person, index) => {
          const who = person.name || "this person";
          return (
            <li key={person.id} className="person">
              <div>
                <div className="person-face">
                  {person.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- already sized when it was uploaded
                    <img src={uploadSmallHref(person.photo)} alt={`Photo of ${who}`} width={person.photo.width} height={person.photo.height} />
                  ) : (
                    <DrawnFigure className="person-drawn" />
                  )}
                </div>
                <button type="button" className={person.photo ? "text-button" : "btn btn-blue person-add"} onClick={() => setPicking(person.id)}>
                  {person.photo ? "Change photo" : "Add photo"}
                  <span className="sr-only">: {who}</span>
                </button>
                {person.photo && (
                  <button type="button" className="text-button" onClick={() => patch(person.id, { photo: null })}>
                    Remove photo<span className="sr-only">: {who}</span>
                  </button>
                )}
              </div>
              <div className="person-words">
                <TextField label="Name" value={person.name} maxLength={settingsLimits.name} onChange={(name) => patch(person.id, { name })} />
                <TextField label="Role" value={person.role} maxLength={settingsLimits.role} onChange={(role) => patch(person.id, { role })} />
                <TextField label="Qualifications" optional value={person.qualifications} maxLength={settingsLimits.qualifications} onChange={(qualifications) => patch(person.id, { qualifications })} />
                {problems[`person-${index}`] && <p className="error">{problems[`person-${index}`]}</p>}
                <div className="person-tools">
                  <button type="button" className="step" disabled={index === 0} onClick={() => move(index, -1)}>
                    Earlier<span className="sr-only"> on the page: {who}</span>
                  </button>
                  <button type="button" className="step" disabled={index === list.length - 1} onClick={() => move(index, 1)}>
                    Later<span className="sr-only"> on the page: {who}</span>
                  </button>
                  <button
                    type="button"
                    className="step"
                    data-to="closed"
                    disabled={list.length === 1}
                    onClick={() => {
                      const before = list;
                      change(list.filter((entry) => entry.id !== person.id));
                      if (person.name) say(`${person.name}: taken off the list.`, { undo: () => setTyped(before) });
                    }}
                  >
                    Remove<span className="sr-only">: {who}</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {list.length < settingsLimits.people && (
        <button
          type="button"
          className="btn btn-line justify-self-start"
          onClick={() => {
            added.current += 1;
            let id = `person-${list.length + added.current}`;
            while (list.some((person) => person.id === id)) id += "-b";
            change([...list, { id, name: "", role: "", qualifications: "", photo: null }]);
          }}
        >
          Add a person
        </button>
      )}
      <PartSave
        saving={saving}
        unsaved={unsaved}
        result={result}
        onUndo={() => {
          setTyped(null);
          clear();
        }}
      />
      {picking && (
        <PhotoPicker
          most={1200}
          onClose={() => setPicking("")}
          onPick={([photo]) => {
            if (photo?.from === "upload") patch(picking, { photo: photo.upload });
            setPicking("");
          }}
        />
      )}
    </form>
  );
}
