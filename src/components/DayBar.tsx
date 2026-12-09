import type { CSSProperties } from "react";
import { bellSchedule, dayPosition, seniorEvening } from "@/content/schoolDay";

const percent = (value: number) => `${(value * 100).toFixed(3)}%`;
const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17];

/**
 * The school day drawn to scale, from 8.40 am to 5.15 pm: periods, breaks, lunch and the
 * senior secondary evening. A drawing only: the same times always appear as text nearby.
 * The marker sits at the custom property --at (0 to 1), set here or by a parent.
 */
export function DayBar({
  at,
  marker = false,
  showHours = false,
  className,
}: {
  at?: number;
  marker?: boolean;
  showHours?: boolean;
  className?: string;
}) {
  return (
    <div
      className={className ? `daybar ${className}` : "daybar"}
      aria-hidden="true"
      style={at === undefined ? undefined : ({ "--at": at } as CSSProperties)}
    >
      <div className="daybar-track">
        {[...bellSchedule, seniorEvening].map((block) => (
          <span
            key={`${block.start}-${block.name}`}
            data-kind={block.kind}
            style={{ left: percent(dayPosition(block.start)), width: percent(dayPosition(block.end) - dayPosition(block.start)) }}
          />
        ))}
        {marker && <span className="daybar-marker" />}
      </div>
      {showHours && (
        <div className="daybar-hours">
          {hours.map((hour) => (
            <span key={hour} style={{ left: percent(dayPosition(hour * 60)) }}>
              {hour > 12 ? hour - 12 : hour}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
