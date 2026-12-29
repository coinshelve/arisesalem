"use client";

import { DayBar } from "@/components/DayBar";
import { useSchool } from "@/components/SchoolProvider";
import { bellSchedule, clockLabel, dayPosition, minutesOf } from "@/content/schoolDay";
import { indiaClock, officeState } from "@/lib/office";
import { useMinute } from "@/lib/useMinute";

const salem = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

type Reading = { label: string; line: string; at?: number };

/** What the timetable says at a given moment in Salem, on a day the school is open or closed. */
function read(stamp: number, closed: readonly string[]): Reading {
  const parts = salem.formatToParts(new Date(stamp));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  const weekday = part("weekday");
  const minutes = Number(part("hour")) * 60 + Number(part("minute"));
  const label = `${weekday}, ${clockLabel(minutes)} in Salem`;
  const sunday = weekday === "Sunday";
  const saturday = weekday === "Saturday";
  const next = sunday || saturday ? "on Monday" : "tomorrow";

  if (!sunday && closed.includes(indiaClock(stamp).day)) return { label, line: "The school is closed today." };
  if (sunday) return { label, line: "No classes on Sundays. The timetable starts again on Monday at 8.40 am." };
  if (minutes < minutesOf("08:40")) return { label, line: "School starts at 8.40 am, with assembly at 8.50 am." };

  const now = { label, at: dayPosition(minutes) };
  if (saturday && minutes >= minutesOf("15:15")) {
    return minutes < minutesOf("16:00")
      ? { ...now, line: "On the timetable now: Saturday's ninth period, until 4.00 pm." }
      : { label, line: `The school day is over. It starts again ${next} at 8.40 am.` };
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
  return { label, line: `The school day is over. It starts again ${next} at 8.40 am.` };
}

/** A small panel that places the visitor inside the school day, at the time it is in Salem. */
export function NowAtArise() {
  const minute = useMinute();
  const { reach, closed } = useSchool();
  const reading = minute === null ? null : read(minute, closed);

  return (
    <aside className="now on-dark" aria-label="The school day in Salem">
      <p className="now-label">{reading ? reading.label : "School days in Salem"}</p>
      <p className="now-line">
        {reading ? reading.line : "Monday to Saturday, 8.40 am to 3.30 pm. Assembly at 8.50 am."}
      </p>
      <DayBar at={reading?.at} marker={reading?.at !== undefined} className="now-bar" />
      <p className="now-foot">
        {minute === null ? `Office hours ${reach.hours.time}, ${reach.hours.days}` : officeState(minute, reach.hours, closed).text}
      </p>
    </aside>
  );
}
