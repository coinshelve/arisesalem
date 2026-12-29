"use client";

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { saveAdmissionYearAction, saveCampaignAction } from "../_actions/admissions";
import { Picks, TextField } from "./Field";
import { PhonePreview } from "./PhonePreview";
import { SaveBar } from "./SaveBar";
import { useSay } from "./Say";
import { useHash } from "./useHash";
import { useLeaveWarning } from "./useSave";
import { campaignLimits, campaignReport, classNames, defaultLastDateLabel, plainDay, seatField, seatStateNames, seatStates, seatsAge, type Campaign } from "@/lib/campaign";
import { schoolYearLabel } from "@/lib/classes";
import { settingsLimits, type Figure, type Problems } from "@/lib/settings";

type SeatDraft = { state: string; left: string };
type CampaignDraft = Pick<Campaign, "open" | "notice" | "lastDate" | "lastDateLabel" | "offer" | "openDay"> & { seats: Record<string, SeatDraft>; seatsChecked: boolean };
type YearDraft = { start: string; figures: Figure[] };

const campaignDraft = ({ open, notice, lastDate, lastDateLabel, seats, offer, openDay }: Campaign): CampaignDraft => ({
  open,
  notice,
  lastDate,
  lastDateLabel,
  seats: Object.fromEntries(classNames.map((name) => [name, { state: seats[name].state, left: seats[name].left === null ? "" : String(seats[name].left) }])),
  seatsChecked: false,
  offer: { ...offer },
  openDay: { ...openDay },
});

/** What the page can say besides that admissions are open. Each is a button until it is wanted. */
const parts = [
  { id: "last-date", report: "Last date", title: "Last date to apply", add: "Set a last date", why: "The page counts the days down and takes the date off by itself the day after." },
  { id: "seats", report: "Seats", title: "Seats by class", add: "Show the seats left", why: "Only the classes you give a status are shown, with the day they were counted." },
  { id: "offer", report: "Fee offer", title: "A fee offer", add: "Announce an offer", why: "It comes off the page the day after its last day." },
  { id: "open-day", report: "Open day", title: "An open day", add: "Invite parents to an open day", why: "It comes off the page once the day is over." },
  { id: "news", report: "Notice", title: "One line of news", add: "Add a line of news", why: "It stands under the two buttons, for example the day of an assessment." },
] as const;
type PartId = (typeof parts)[number]["id"];

/** Which boxes belong to each part, so a part can be put back as it was. */
const fieldsOf: Record<PartId, Array<keyof CampaignDraft>> = {
  "last-date": ["lastDate", "lastDateLabel"],
  seats: ["seats", "seatsChecked"],
  offer: ["offer"],
  "open-day": ["openDay"],
  news: ["notice"],
};
const emptied: Record<PartId, (draft: CampaignDraft) => Partial<CampaignDraft>> = {
  "last-date": () => ({ lastDate: "", lastDateLabel: defaultLastDateLabel }),
  seats: ({ seats }) => ({ seats: Object.fromEntries(Object.keys(seats).map((name) => [name, { state: "", left: "" }])), seatsChecked: false }),
  offer: () => ({ offer: { title: "", detail: "", until: "" } }),
  "open-day": () => ({ openDay: { title: "", date: "", time: "", detail: "" } }),
  news: () => ({ notice: "" }),
};
const filled: Record<PartId, (draft: CampaignDraft) => boolean> = {
  "last-date": (draft) => Boolean(draft.lastDate),
  seats: (draft) => Object.values(draft.seats).some((seat) => seat.state || seat.left),
  offer: (draft) => Object.values(draft.offer).some(Boolean),
  "open-day": (draft) => Object.values(draft.openDay).some(Boolean),
  news: (draft) => Boolean(draft.notice),
};

/** Everything the Admissions page says that changes from week to week, with the page itself beside it. */
export function AdmissionsEditor({
  campaign,
  admissionStart,
  figures,
  automatic,
  today,
  latest,
}: {
  campaign: Campaign;
  /** The year chosen by hand, or null when it follows the date */
  admissionStart: number | null;
  figures: Figure[];
  /** The year the date gives by itself today */
  automatic: number;
  today: string;
  /** The latest day a date may be set to */
  latest: string;
}) {
  const say = useSay();
  const hash = useHash();
  const form = useRef<HTMLFormElement>(null);
  const storedCampaign = campaignDraft(campaign);
  const storedYear: YearDraft = { start: admissionStart === null ? "" : String(admissionStart), figures };
  const [typedCampaign, setTypedCampaign] = useState<CampaignDraft | null>(null);
  const [typedYear, setTypedYear] = useState<YearDraft | null>(null);
  const [opened, setOpened] = useState<PartId[]>([]);
  const [problems, setProblems] = useState<Problems>({});
  const [message, setMessage] = useState("");
  const [saves, setSaves] = useState(0);
  const [saving, begin] = useTransition();

  const values = typedCampaign ?? storedCampaign;
  const year = typedYear ?? storedYear;
  const newCampaign = JSON.stringify(values) !== JSON.stringify(storedCampaign);
  const newYear = JSON.stringify(year) !== JSON.stringify(storedYear);
  const unsaved = newCampaign || newYear;
  useLeaveWarning(unsaved);

  const change = (patch: Partial<CampaignDraft>) => setTypedCampaign({ ...values, ...patch });
  const setSeat = (name: string, patch: Partial<SeatDraft>) => change({ seats: { ...values.seats, [name]: { ...values.seats[name], ...patch } } });
  const setFigure = (index: number, patch: Partial<Figure>) => setTypedYear({ ...year, figures: year.figures.map((figure, at) => (at === index ? { ...figure, ...patch } : figure)) });

  const report = campaignReport(campaign, today);
  const start = year.start ? Number(year.start) : automatic;
  const age = seatsAge(campaign, today);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    begin(async () => {
      const found: Problems = {};
      let trouble = "";
      // The two parts are kept apart on the website, so each is saved only when it changed.
      if (newCampaign) {
        const answer = await saveCampaignAction(values).catch(() => null);
        if (answer?.status === "saved") setTypedCampaign(null);
        else if (answer?.status === "invalid") Object.assign(found, answer.problems);
        else trouble = answer?.status === "failed" ? answer.message : answer?.status === "signed-out" ? "Your sign-in has ended. Sign in again in another tab, then press Save here." : "The website could not be reached. Try again.";
      }
      if (newYear && !trouble) {
        const answer = await saveAdmissionYearAction({ figures: year.figures, admissionStart: year.start ? Number(year.start) : null }).catch(() => null);
        if (answer?.status === "saved") setTypedYear(null);
        else if (answer?.status === "invalid") Object.assign(found, answer.problems);
        else trouble = answer?.status === "failed" ? answer.message : "Not everything was saved. Try again.";
      }
      setProblems(found);
      setSaves((count) => count + 1);
      const wrong = Object.keys(found).length;
      if (trouble) return setMessage(trouble);
      if (wrong > 0) {
        setMessage(wrong === 1 ? "One box needs a look." : `${wrong} boxes need a look.`);
        window.setTimeout(() => form.current?.querySelector(".error")?.scrollIntoView({ block: "center" }), 60);
        return;
      }
      setOpened([]);
      say("Saved. The Admissions page shows it now.");
    });
  }

  const boxes: Record<PartId, ReactNode> = {
    "last-date": (
      <div className="form-pair">
        <TextField label="Last date" type="date" min={today} max={latest} value={values.lastDate} error={problems.lastDate} onChange={(lastDate) => change({ lastDate })} />
        <TextField label="Words above the date" value={values.lastDateLabel} maxLength={campaignLimits.lastDateLabel} onChange={(lastDateLabel) => change({ lastDateLabel })} />
      </div>
    ),
    seats: (
      <>
        <div className="seat-all">
          <label htmlFor="seat-all">Set every class to</label>
          <select
            id="seat-all"
            className="input"
            value=""
            onChange={(event) => change({ seats: Object.fromEntries(classNames.map((name) => [name, { ...values.seats[name], state: event.target.value === "none" ? "" : event.target.value }])) })}
          >
            <option value="" disabled>
              Choose
            </option>
            {seatStates.map((state) => (
              <option key={state} value={state}>
                {seatStateNames[state]}
              </option>
            ))}
            <option value="none">Not shown</option>
          </select>
        </div>
        <ul className="seats">
          {classNames.map((name) => {
            const id = seatField(name);
            return (
              <li key={name} className="seat" data-set={values.seats[name].state ? "" : undefined}>
                <span className="seat-name">{name}</span>
                <select className="input" aria-label={`${name}: status`} aria-invalid={problems[id] ? true : undefined} value={values.seats[name].state} onChange={(event) => setSeat(name, { state: event.target.value })}>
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
                  aria-label={`${name}: how many seats are left`}
                  placeholder="Left"
                  aria-invalid={problems[id] ? true : undefined}
                  value={values.seats[name].left}
                  onChange={(event) => setSeat(name, { left: event.target.value })}
                />
                {problems[id] && <p className="error">{problems[id]}</p>}
              </li>
            );
          })}
        </ul>
        <label className="choice">
          <input type="checkbox" checked={values.seatsChecked} disabled={!filled.seats(values)} onChange={(event) => change({ seatsChecked: event.target.checked })} />
          <span>Counted again today, and still right</span>
        </label>
        <p className="hint">
          {campaign.seatsOn ? `Last counted on ${plainDay(campaign.seatsOn)}${age ? `, ${age} ${age === 1 ? "day" : "days"} ago` : ""}. ` : ""}
          Seats come off the page {campaignLimits.seatsFreshDays} days after they were last counted, so an old number never misleads a parent.
        </p>
      </>
    ),
    offer: (
      <>
        <div className="form-pair">
          <TextField label="The offer" value={values.offer.title} maxLength={campaignLimits.offerTitle} placeholder="Registration fee waived" error={problems.offerTitle} onChange={(title) => change({ offer: { ...values.offer, title } })} />
          <TextField label="Last day of the offer" type="date" min={today} max={latest} value={values.offer.until} error={problems.offerUntil} onChange={(until) => change({ offer: { ...values.offer, until } })} />
        </div>
        <TextField label="Who it is for" value={values.offer.detail} maxLength={campaignLimits.offerDetail} rows={2} onChange={(detail) => change({ offer: { ...values.offer, detail } })} />
      </>
    ),
    "open-day": (
      <>
        <div className="form-pair">
          <TextField label="Day" type="date" min={today} max={latest} value={values.openDay.date} error={problems.openDayDate} onChange={(date) => change({ openDay: { ...values.openDay, date } })} />
          <TextField label="Time" value={values.openDay.time} maxLength={campaignLimits.openDayTime} placeholder="10 am to 1 pm" onChange={(time) => change({ openDay: { ...values.openDay, time } })} />
        </div>
        <TextField label="What it is called" optional value={values.openDay.title} maxLength={campaignLimits.openDayTitle} placeholder="Open day" onChange={(title) => change({ openDay: { ...values.openDay, title } })} />
        <TextField label="What families will see" optional value={values.openDay.detail} maxLength={campaignLimits.openDayDetail} rows={2} onChange={(detail) => change({ openDay: { ...values.openDay, detail } })} />
      </>
    ),
    news: <TextField label="The line" value={values.notice} maxLength={campaignLimits.notice} placeholder="Assessment for Grade 11 on Saturday at 10 am" onChange={(notice) => change({ notice })} />,
  };

  const years = [...new Set([automatic - 1, automatic, automatic + 1, ...(admissionStart === null ? [] : [admissionStart])])].sort();
  const isOpen = (id: PartId) => opened.includes(id) || hash === id || filled[id](storedCampaign) || filled[id](values);
  /** Taken off here, and still on the website until it is saved */
  const comingOff = (id: PartId) => filled[id](storedCampaign) && !filled[id](values) && !opened.includes(id);

  return (
    <form ref={form} className="beside" onSubmit={onSubmit} noValidate>
      <div className="beside-main">
        <section className="slab part" aria-labelledby="year-title">
          <p className="banner-line" data-closed={values.open ? undefined : ""}>
            Admissions {values.open && "Open "}
            {start}-{String(start + 1).slice(2)} · Pre-KG to Grade 12 · CBSE
          </p>
          <div className="part-head">
            <h2 id="year-title">Admissions are {values.open ? "open" : "closed"}</h2>
            <label className="switch">
              <span className="sr-only">Admissions are open</span>
              <input type="checkbox" role="switch" checked={values.open} onChange={(event) => change({ open: event.target.checked })} />
              <span className="switch-track" aria-hidden="true" />
              <span className="switch-word" aria-hidden="true">
                {values.open ? "Open" : "Shut"}
              </span>
            </label>
          </div>
          {!values.open && <p className="hint">The page keeps its form and its phone numbers, and leaves out every date, seat and offer below.</p>}
          <Picks
            legend="School year in the banner, on every page"
            options={[{ value: "", label: `Follow the date (${schoolYearLabel(automatic)})` }, ...years.map((value) => ({ value: String(value), label: schoolYearLabel(value) }))]}
            value={year.start}
            onChange={(value) => setTypedYear({ ...year, start: value })}
          />
          <p className="hint">
            {year.start
              ? `Kept at ${schoolYearLabel(start)} until 31 May ${start + 1}. After that it follows the date again.`
              : `Nothing to do each year: on 1 November ${automatic} the whole website moves to ${schoolYearLabel(automatic + 1)} by itself.`}
          </p>
          <div className="figures">
            {year.figures.map((figure, index) => (
              <div key={index} className="figure-pair" role="group" aria-label={`Figure ${index + 1} under the banner`}>
                <TextField label="Figure" value={figure.figure} maxLength={settingsLimits.figure} onChange={(value) => setFigure(index, { figure: value })} />
                <TextField label="Its words" value={figure.label} maxLength={settingsLimits.figureLabel} onChange={(value) => setFigure(index, { label: value })} />
                {problems[`figure-${index}`] && <p className="error">{problems[`figure-${index}`]}</p>}
              </div>
            ))}
          </div>
        </section>

        {parts.map((part) => {
          const state = report.find((entry) => entry.part === part.report);
          if (!isOpen(part.id)) return null;
          if (comingOff(part.id)) {
            return (
              <section key={part.id} className="slab part part-off" aria-labelledby={`${part.id}-title`}>
                <div className="part-head">
                  <h2 id={`${part.id}-title`}>{part.title}</h2>
                  <button type="button" className="text-button" onClick={() => change(Object.fromEntries(fieldsOf[part.id].map((field) => [field, storedCampaign[field]])))}>
                    Keep it<span className="sr-only"> on the page: {part.title}</span>
                  </button>
                </div>
                <p className="hint">Comes off the page when you save.</p>
              </section>
            );
          }
          return (
            <section key={part.id} id={part.id} className="slab part" aria-labelledby={`${part.id}-title`}>
              <div className="part-head">
                <h2 id={`${part.id}-title`}>{part.title}</h2>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    change(emptied[part.id](values));
                    setOpened((current) => current.filter((id) => id !== part.id));
                    if (hash === part.id) window.location.hash = "";
                  }}
                >
                  Take it off<span className="sr-only"> the page: {part.title}</span>
                </button>
              </div>
              <p className="entry-state" data-tone={state?.shown ? "live" : undefined}>
                {state?.shown ? `On the page: ${state.text}` : filled[part.id](storedCampaign) ? state?.text : part.why}
              </p>
              {boxes[part.id]}
            </section>
          );
        })}

        <div className="part-adds" role="group" aria-label="Add to the page">
          {parts
            .filter((part) => !isOpen(part.id))
            .map((part) => (
              <button key={part.id} type="button" className="part-add" onClick={() => setOpened((current) => [...current, part.id])}>
                <strong>{part.add}</strong>
                <span>{part.why}</span>
              </button>
            ))}
        </div>
      </div>

      <PhonePreview path="/admissions" title="The Admissions page as parents see it now" version={`${campaign.savedAt}-${saves}`} />

      <SaveBar state={saving ? "Saving" : unsaved ? "Not saved yet" : "The website shows this"} tone={unsaved ? "unsaved" : undefined} problem={message}>
        {unsaved && !saving && (
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setTypedCampaign(null);
              setTypedYear(null);
              setProblems({});
              setMessage("");
            }}
          >
            Undo
          </button>
        )}
        <button type="submit" className="btn btn-green" disabled={saving || !unsaved}>
          Save and publish
        </button>
      </SaveBar>
    </form>
  );
}
