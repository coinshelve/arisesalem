"use client";

import { useSyncExternalStore } from "react";
import { DayBar } from "@/components/DayBar";
import { bellSchedule, clockLabel, dayPosition, minutesOf } from "@/content/schoolDay";
import { school } from "@/content/school";

/* The clock is read once a minute. Before JavaScript runs, the panel shows the usual hours. */
const subscribe = (callback: () => void) => {
  const timer = window.setInterval(callback, 15000);
  return () => window.clearInterval(timer);
};
const currentMinute = () => Math.floor(Date.now() / 60000);
const noMinute = () => null;

const salem = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

type Reading = { label: string; line: string; at?: number; officeOpen: boolean };

/** What the timetable says at a given minute in Salem. Holidays are not known here, so it only ever speaks of the timetable. */
function read(stamp: number): Reading {
  const parts = salem.formatToParts(new Date(stamp * 60000));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  const weekday = part("weekday");
  const minutes = Number(part("hour")) * 60 + Number(part("minute"));
  const label = `${weekday}, ${clockLabel(minutes)} in Salem`;
  const sunday = weekday === "Sunday";
  const saturday = weekday === "Saturday";
  const officeOpen = !sunday && minutes >= minutesOf(school.officeHours.opens) && minutes < minutesOf(school.officeHours.closes);
  const next = sunday || saturday ? "on Monday" : "tomorrow";

  if (sunday) return { label, line: "No classes on Sundays. The timetable starts again on Monday at 8.40 am.", officeOpen };
  if (minutes < minutesOf("08:40")) return { label, line: "School starts at 8.40 am, with assembly at 8.50 am.", officeOpen };

  const now = { label, at: dayPosition(minutes), officeOpen };
  if (saturday && minutes >= minutesOf("15:15")) {
    return minutes < minutesOf("16:00")
      ? { ...now, line: "On the timetable now: Saturday's ninth period, until 4.00 pm." }
      : { label, line: `The school day is over. It starts again ${next} at 8.40 am.`, officeOpen };
  }

  const block = bellSchedule.find((item) => minutes >= minutesOf(item.start) && minutes < minutesOf(item.end));
  if (block) {
    const until = clockLabel(block.end);
    const lines: Record<string, string> = {
      start: "On the timetable now: the school day begins. Assembly is at 8.50 am.",
      assembly: `On the timetable now: assembly, until ${until}.`,
      period: `On the timetable now: ${block.name.toLowerCase()}, until ${until}.`,
      break: `On the timetable now: a ten-minute break, until ${until}.`,
      lunch: `On the timetable now: lunch, until ${until}.`,
      home: "On the timetable now: home time. Kindergarten leaves first, at 3.15 pm.",
    };
    return { ...now, line: lines[block.kind] };
  }
  if (minutes < minutesOf("17:10")) {
    return { ...now, line: "On the timetable now: special classes for senior secondary, until 5.10 pm." };
  }
  return { label, line: `The school day is over. It starts again ${next} at 8.40 am.`, officeOpen };
}

/** A small panel that places the visitor inside the school day, at the time it is in Salem. */
export function NowAtArise() {
  const minute = useSyncExternalStore(subscribe, currentMinute, noMinute);
  const reading = minute === null ? null : read(minute);

  return (
    <aside className="now on-dark" aria-label="The school day in Salem">
      <p className="now-label">{reading ? reading.label : "School days in Salem"}</p>
      <p className="now-line">
        {reading ? reading.line : "Monday to Saturday, 8.40 am to 3.30 pm. Assembly at 8.50 am."}
      </p>
      <DayBar at={reading?.at} marker={reading?.at !== undefined} className="now-bar" />
      <div className="now-foot">
        <p>
          {reading?.officeOpen ? (
            <>
              Within office hours. <a href={school.enquiries.phoneHref}>Call {school.enquiries.phoneDisplay}</a>
            </>
          ) : (
            <>
              Office hours {school.officeHours.time}, {school.officeHours.days}
            </>
          )}
        </p>
      </div>
    </aside>
  );
}
