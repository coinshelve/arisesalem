"use client";

import { useEffect, useRef, useState } from "react";
import { DayBar } from "@/components/DayBar";
import { Photo } from "@/components/Photo";
import { clockLabel, dayEnd, dayPosition, minutesOf, type DayMoment } from "@/content/schoolDay";
import type { Picture } from "@/lib/media";
import { useHydrated } from "@/lib/useHydrated";

export type StoryMoment = Omit<DayMoment, "photo"> & { image?: Picture };

function Media({ moment, sizes, eager = false }: { moment: StoryMoment; sizes: string; eager?: boolean }) {
  if (moment.image) return <Photo image={moment.image} sizes={sizes} reveal={false} eager={eager} />;
  if (!moment.panel) return null;
  return (
    <div className="day-panel" data-tone={moment.panel.tone}>
      <span className="day-panel-big">{moment.panel.big}</span>
      <span className="day-panel-small">{moment.panel.small}</span>
    </div>
  );
}

/**
 * A school day told in order. On wide screens a frame stays in view and changes with
 * each moment, while the bar above tracks the clock as the visitor scrolls. On small
 * screens and without JavaScript, each moment carries its own photograph.
 */
export function DayStory({ moments }: { moments: StoryMoment[] }) {
  const hydrated = useHydrated();
  const [active, setActive] = useState(0);
  // The frame's photographs wait behind one another, so lazy loading would never start them: load them as the section nears.
  const [near, setNear] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const items = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // Only where the frame is shown: on narrow screens each moment carries its own photograph.
        const frame = element.querySelector(".day-frame");
        if (frame && getComputedStyle(frame).display !== "none") setNear(true);
        observer.disconnect();
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const starts = moments.map((moment) => minutesOf(moment.time));
    const update = () => {
      frame = 0;
      // The moment being read is the last one whose top has passed the middle of the screen.
      const middle = window.innerHeight * 0.5;
      let index = 0;
      let share = 0;
      items.current.forEach((item, i) => {
        if (!item) return;
        const box = item.getBoundingClientRect();
        if (box.top < middle) {
          index = i;
          share = Math.min(1, (middle - box.top) / Math.max(box.height, 1));
        }
      });
      const from = starts[index];
      const to = starts[index + 1] ?? minutesOf(dayEnd) - 5;
      const minutes = from + share * (to - from);
      root.current?.style.setProperty("--at", dayPosition(minutes).toFixed(4));
      if (clock.current) clock.current.textContent = clockLabel(Math.round(minutes / 5) * 5);
      setActive((current) => (current === index ? current : index));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [moments]);

  return (
    <div className="day" ref={root} data-enhanced={hydrated ? "" : undefined}>
      <div className="day-ribbon">
        <DayBar marker showHours />
        <span className="day-clock" aria-hidden="true">
          <span ref={clock}>{clockLabel(moments[0].time)}</span>
        </span>
      </div>

      <div className="day-grid">
        <div className="day-frame" aria-hidden="true">
          {moments.map((moment, index) => (
            <div key={moment.time} className="day-slide" data-shown={index <= active ? "" : undefined}>
              <Media moment={moment} sizes="(min-width: 64rem) 48vw, 1px" eager={near} />
              <span className="day-slide-time">{clockLabel(moment.time)}</span>
            </div>
          ))}
        </div>

        <ol className="day-moments">
          {moments.map((moment, index) => (
            <li
              key={moment.time}
              className="day-moment"
              data-active={index === active ? "" : undefined}
              ref={(element) => {
                items.current[index] = element;
              }}
            >
              <div className="day-moment-media">
                <Media moment={moment} sizes="(min-width: 40rem) 60vw, 100vw" />
              </div>
              <p className="day-time">
                <time dateTime={moment.time}>{clockLabel(moment.time)}</time>
              </p>
              <h3 className="day-title">{moment.title}</h3>
              <p className="day-text">{moment.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
