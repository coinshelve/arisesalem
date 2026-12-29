"use client";

import { useTransition } from "react";
import { saveSpecialDayAction } from "../_actions/notices";
import { useSay } from "./Say";
import { longDay } from "@/lib/campaign";
import type { SpecialDay } from "@/lib/notices";

/** Switches a special day's greeting on or off, at once. */
export function DaySwitch({ day, date, disabled }: { day: SpecialDay; date: string; disabled?: boolean }) {
  const say = useSay();
  const [pending, start] = useTransition();

  return (
    <label className="switch">
      <span className="sr-only">{day.name} greeting on the website</span>
      <input
        type="checkbox"
        role="switch"
        checked={day.on}
        disabled={pending || disabled}
        onChange={(event) => {
          const on = event.target.checked;
          start(async () => {
            const answer = await saveSpecialDayAction({ ...day, on }).catch(() => null);
            if (answer?.status === "saved") say(on ? `${day.name}: the greeting shows on ${longDay(date)}.` : `${day.name}: switched off.`);
            else {
              const why = answer?.status === "invalid" ? Object.values(answer.problems)[0] : answer?.status === "failed" ? answer.message : "Not saved. Reload the page and try again.";
              say(why, { bad: true });
            }
          });
        }}
      />
      <span className="switch-track" aria-hidden="true" />
      <span className="switch-word" aria-hidden="true">
        {day.on ? "On" : "Off"}
      </span>
    </label>
  );
}
