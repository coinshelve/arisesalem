import type { CSSProperties } from "react";
import { DayBar } from "@/components/DayBar";
import { Photo } from "@/components/Photo";
import { clockLabel, dayMoments } from "@/content/schoolDay";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";

/**
 * The school day from the first bell to the last, each part of it a block with its time on a
 * plate. The bar above is the same day drawn to scale.
 */
export function DayWall() {
  return (
    <>
      <DayBar showHours className="hours-bar" />
      <ol className="hours" {...reveal("stagger")}>
        {dayMoments.map(({ time, title, text, photo, panel }, index) => (
          <li key={time} className="hour" data-tone={panel?.tone} style={{ "--i": index } as CSSProperties}>
            {panel ? (
              <p className="hour-figure">
                <span>{panel.big}</span> {panel.small}
              </p>
            ) : (
              photo && <Photo image={picture(photo)} sizes="(min-width: 64rem) 34vw, 45vw" reveal={false} />
            )}
            <div className="hour-words">
              <p className="hour-time">
                <time dateTime={time}>{clockLabel(time)}</time>
              </p>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
