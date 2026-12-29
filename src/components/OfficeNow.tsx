"use client";

import { useSchool } from "@/components/SchoolProvider";
import { officeState } from "@/lib/office";
import { useMinute } from "@/lib/useMinute";

/** "Office open until 5.30 pm" or "Office opens tomorrow at 8.45 am", by the clock in Salem. */
export function OfficeNow() {
  const { reach, closed } = useSchool();
  const minute = useMinute();
  if (minute === null) return <>Replies in office hours</>;
  const { open, text } = officeState(minute, reach.hours, closed);
  return (
    <span className="office-now" data-open={open ? "" : undefined}>
      {text}
    </span>
  );
}
