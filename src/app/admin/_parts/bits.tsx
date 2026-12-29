/** Small pieces the panel's pages are built from. None of them needs the browser. */
import Link from "next/link";
import type { ReactNode } from "react";
import { dayParts, longDay } from "@/lib/campaign";
import { stripOn, stripTitle, type StripItem } from "@/lib/notices";

/** The top of a page: its name, one line about it, and what can be done from here. */
export function PageHead({ title, line, children }: { title: ReactNode; line?: ReactNode; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {line && <p>{line}</p>}
      </div>
      {children && <div className="page-head-actions">{children}</div>}
    </div>
  );
}

/** A day as a leaf torn from a calendar. */
export function Leaf({ day, tone }: { day: string; tone?: string }) {
  const parts = dayParts(day);
  return (
    <time dateTime={day} className="leaf" data-tone={tone}>
      <span className="leaf-month">{parts.month.slice(0, 3)}</span>
      <span className="leaf-day">{parts.day}</span>
      <span className="sr-only">{longDay(day)}</span>
    </time>
  );
}

/** The strip as parents see it at the top of every page today. */
export function StripNow({ items, today }: { items: StripItem[]; today: string }) {
  const item = stripOn(items, today);
  if (!item) return <p className="strip-none">No notice is showing.</p>;
  return (
    <div className="strip-item strip-shown" data-kind={item.kind}>
      <p className="strip-row">
        <strong>{stripTitle(item)}</strong>
        {item.text && <span> {item.text}</span>}
        {item.href && <span className="strip-link">Read more</span>}
      </p>
    </div>
  );
}

/** A large coloured block that leads to one piece of work. */
export function Tile({ href, tone, title, text }: { href: string; tone: "burgundy" | "blue" | "green" | "yellow" | "white"; title: string; text: string }) {
  return (
    <Link href={href} className="tile" data-tone={tone}>
      <strong>{title}</strong>
      <span>{text}</span>
    </Link>
  );
}

const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
/** 3 gives "Three", 14 gives "14": for the start of a sentence. */
export const inWords = (count: number) => words[count] ?? String(count);
