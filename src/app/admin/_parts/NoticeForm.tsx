"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { saveNoticeAction } from "../_actions/notices";
import { StripNow } from "./bits";
import { Picks, TextField } from "./Field";
import { useSave } from "./useSave";
import { CopyLink } from "@/components/blog/CopyLink";
import { addDays, dayParts, isDay, longDay } from "@/lib/campaign";
import { external } from "@/lib/links";
import { noticeLimits, type Notice, type NoticeKind } from "@/lib/notices";
import { nextWorkingDay, type Hours } from "@/lib/office";
import { noticeMessage, shareLink } from "@/lib/replies";

/** Why the school is closed, and the words that go to parents. */
const reasons = [
  { value: "Because of heavy rain.", label: "Heavy rain" },
  { value: "The government has declared a holiday.", label: "Holiday declared" },
  { value: "For the election.", label: "Election" },
  { value: "For a school function.", label: "School function" },
  { value: "", label: "No reason given" },
];

/** Something in the school calendar that a notice could be about. */
export type NoticeStart = { label: string; title: string; from: string; until: string };

const words = (day: string) => {
  const { weekday, day: number, month } = dayParts(day);
  return `${weekday}, ${number} ${month}`;
};

type Draft = Pick<Notice, "title" | "text" | "from" | "until" | "href">;

/**
 * Closing the school, or putting up a notice. For a closure the words write themselves from the
 * days and the reason, and can still be changed; what the office has typed is never written over.
 */
export function NoticeForm({
  kind,
  notice,
  today,
  first,
  hours,
  closed,
  starts,
  site,
}: {
  kind: NoticeKind;
  /** One already up, to change */
  notice: Notice | null;
  today: string;
  /** The day a closure most likely starts */
  first: string;
  hours: Hours;
  closed: string[];
  starts: NoticeStart[];
  site: string;
}) {
  const [draft, setDraft] = useState<Draft>(notice ?? { title: "", text: "", from: kind === "closed" ? first : today, until: kind === "closed" ? first : addDays(today, 7), href: "" });
  const [reason, setReason] = useState<string | null>(null);
  const [typed, setTyped] = useState({ title: Boolean(notice), text: Boolean(notice) });
  const [up, setUp] = useState<Notice | null>(null);
  const { save, saving, result, problems } = useSave(saveNoticeAction);

  const from = isDay(draft.from) ? draft.from : first;
  const until = isDay(draft.until) && draft.until >= from ? draft.until : from;
  const opens = nextWorkingDay(until, hours, closed.filter((day) => day > until));
  const own = kind === "closed" ? { title: from === until ? `School closed on ${words(from)}` : `School closed from ${words(from)} to ${words(until)}`, text: [reason, `We open again on ${words(opens)}.`].filter(Boolean).join(" ") } : { title: "", text: "" };
  const shown = { ...draft, title: typed.title ? draft.title : own.title, text: typed.text ? draft.text : own.text, from, until };
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save({ ...shown, from: draft.from, until: draft.until || draft.from, id: notice?.id, kind }, (saved) => {
      setUp(saved.notice);
      window.scrollTo({ top: 0 });
    });
  }

  if (up) {
    const message = noticeMessage(up, site);
    return (
      <section className="done" aria-labelledby="up-title">
        <h2 id="up-title" tabIndex={-1}>
          {up.from <= addDays(today, kind === "closed" ? 1 : 0) ? "It is at the top of every page. Now tell parents." : `It goes up by itself on ${longDay(kind === "closed" ? addDays(up.from, -1) : up.from)}.`}
        </h2>
        <p className="done-message">{message}</p>
        <div className="row">
          <a href={shareLink(message)} className="btn btn-primary" {...external}>
            Send on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <CopyLink href={message} what="message" className="btn btn-line" />
          <Link href="/admin/notices" className="btn btn-line">
            Done
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form className="slab form notice-form" onSubmit={onSubmit} noValidate aria-labelledby="form-title">
      <h2 id="form-title">{notice ? "Change it" : kind === "closed" ? "The school is closed" : "Put up a notice"}</h2>

      {!notice && starts.length > 0 && (
        <div className="from-calendar" role="group" aria-label="From the school calendar">
          <p>From the school calendar</p>
          <div>
            {starts.map((start) => (
              <button
                key={start.label}
                type="button"
                className="step"
                onClick={() => {
                  set({ title: start.title, from: start.from, until: start.until });
                  setTyped((current) => ({ ...current, title: kind === "notice" }));
                  if (kind === "closed") setReason(`${start.title}.`);
                }}
              >
                {start.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {kind === "closed" && !notice && <Picks legend="Why?" options={reasons} value={reason} onChange={setReason} />}

      <div className="form-pair">
        <TextField
          label={kind === "closed" ? "First day closed" : "Show it from"}
          type="date"
          value={draft.from}
          error={problems.from}
          onChange={(value) => set({ from: value, ...(isDay(value) && draft.until < value && { until: value }) })}
        />
        <TextField label={kind === "closed" ? "Last day closed" : "Until the end of"} type="date" value={draft.until} min={draft.from} error={problems.until} onChange={(value) => set({ until: value })} />
      </div>

      <TextField
        label={kind === "closed" ? "What parents read first" : "The notice"}
        value={shown.title}
        maxLength={noticeLimits.title}
        placeholder="Parent–teacher meeting this Saturday"
        error={problems.title}
        onChange={(value) => {
          setTyped((current) => ({ ...current, title: true }));
          set({ title: value });
        }}
      />
      <TextField
        label="A little more"
        optional
        value={shown.text}
        maxLength={noticeLimits.text}
        rows={2}
        placeholder="Grades 1 to 5 from 9 am, Grades 6 to 10 from 11 am"
        onChange={(value) => {
          setTyped((current) => ({ ...current, text: true }));
          set({ text: value });
        }}
      />
      {kind === "notice" && (
        <TextField label="Where it leads" optional value={draft.href} placeholder="/school-day" hint="A page of this website, such as /admissions, or a full https:// address." error={problems.href} onChange={(value) => set({ href: value })} />
      )}

      <div className="as-seen">
        <p>As parents will see it, at the top of every page</p>
        {shown.title ? <StripNow items={[{ ...shown, id: "draft", kind }]} today={from} /> : <p className="strip-none">Write the notice and it appears here.</p>}
        {kind === "closed" && <p>It shows from the day before. On the days themselves the website says the office is closed, and the clock for our promised call waits until it opens.</p>}
      </div>

      {result && result.status !== "saved" && result.status !== "invalid" && (
        <p className="error" role="alert">
          {result.status === "failed" ? result.message : "Your sign-in has ended. Reload the page, sign in and try again."}
        </p>
      )}
      <div className="row">
        <button type="submit" className="btn btn-green" disabled={saving}>
          {saving ? "Saving" : notice ? "Save changes" : "Put it up"}
        </button>
        <Link href="/admin/notices" className="btn btn-line">
          Cancel
        </Link>
      </div>
    </form>
  );
}
