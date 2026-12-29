"use client";

import { useState, type FormEvent } from "react";
import { saveContactAction } from "../_actions/school";
import { Picks, TextField } from "./Field";
import { PartSave } from "./PartSave";
import { useSay } from "./Say";
import { useLeaveWarning, useSave } from "./useSave";
import { checkContact, reachOf, readContact, settingsLimits, type Contact } from "@/lib/settings";

/** How parents reach the school, and the hours the office answers in. */
export function ContactForm({ contact }: { contact: Contact }) {
  const say = useSay();
  const [typed, setTyped] = useState<Contact | null>(null);
  const { saving, result, problems, clear, save } = useSave(saveContactAction);
  const values = typed ?? contact;
  const unsaved = JSON.stringify(values) !== JSON.stringify(contact);
  useLeaveWarning(unsaved);

  const change = (patch: Partial<Contact>) => {
    setTyped({ ...values, ...patch });
    if (result) clear();
  };
  const setPhone = (index: number, value: string) => change({ officePhones: values.officePhones.map((phone, at) => (at === index ? value : phone)) });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save(values, () => {
      setTyped(null);
      say("Saved. Every page has the new details.");
    });
  }

  // Shown only while it is right, so a half-typed number is never read back as if it were.
  const shown = Object.keys(checkContact(values)).length === 0 ? reachOf(readContact(values)) : null;

  return (
    <form id="contact" className="slab part" aria-labelledby="contact-title" onSubmit={onSubmit} noValidate>
      <div className="part-head">
        <h2 id="contact-title">Phone, email and hours</h2>
      </div>
      {shown && (
        <p className="as-read">
          <strong>{shown.phone.display}</strong> {shown.hours.days}, {shown.hours.time}
        </p>
      )}
      <div className="form-trio">
        <TextField label="Admissions phone" type="tel" inputMode="tel" value={values.phone} error={problems.phone} onChange={(phone) => change({ phone })} />
        <TextField label="WhatsApp number" type="tel" inputMode="tel" value={values.whatsapp} error={problems.whatsapp} onChange={(whatsapp) => change({ whatsapp })} />
        <TextField label="Admissions email" type="email" inputMode="email" value={values.email} error={problems.email} onChange={(email) => change({ email })} />
      </div>

      <Picks
        legend="The office is open"
        options={[
          { value: "6", label: "Monday to Saturday" },
          { value: "5", label: "Monday to Friday" },
        ]}
        value={String(values.lastDay)}
        onChange={(value) => change({ lastDay: value === "5" ? 5 : 6 })}
      />
      <div className="form-trio">
        <TextField label="From" type="time" value={values.opens} error={problems.opens} onChange={(opens) => change({ opens })} />
        <TextField label="To" type="time" value={values.closes} onChange={(closes) => change({ closes })} />
      </div>
      <p className="hint">Parents are promised a call within one hour, counted inside these hours only.</p>

      <div className="form-trio">
        {values.officePhones.map((phone, index) => (
          <TextField
            key={index}
            label={values.officePhones.length > 1 ? `School office, number ${index + 1}` : "School office"}
            type="tel"
            inputMode="tel"
            value={phone}
            error={index === 0 ? problems.officePhones : undefined}
            onChange={(value) => setPhone(index, value)}
          />
        ))}
        {values.officePhones.length < settingsLimits.phones && (
          <button type="button" className="btn btn-line form-add" onClick={() => change({ officePhones: [...values.officePhones, ""] })}>
            Add an office number
          </button>
        )}
      </div>
      <div className="form-trio">
        <TextField label="Office email" type="email" inputMode="email" value={values.officeEmail} error={problems.officeEmail} onChange={(officeEmail) => change({ officeEmail })} />
        <TextField label="Email for job applications" type="email" inputMode="email" value={values.careersEmail} error={problems.careersEmail} onChange={(careersEmail) => change({ careersEmail })} />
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
