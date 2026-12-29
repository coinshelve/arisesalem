import type { CSSProperties, ReactNode } from "react";
import type { Shelves, Subject } from "@/content/academics";
import { reveal } from "@/lib/motion";

type Tone = "blue" | "green" | "yellow" | "burgundy";
export type Pile = { name: string; note?: string; tone: Tone; top: "cube" | "pencil" | "ball" | "flask"; books: Subject[] };

/** The three piles of a stage: what it is taught under Studies, Skills and Sports. */
export const pilesOf = ({ studies, skills, sports }: Shelves): Pile[] => [
  { name: "Studies", tone: "blue", top: "cube", books: studies },
  { name: "Skills", tone: "green", top: "pencil", books: skills },
  { name: "Sports", tone: "yellow", top: "ball", books: sports },
];

/** What lies on top of each pile, drawn from plain solid shapes. */
const tops: Record<Pile["top"], ReactNode> = {
  cube: (
    <svg viewBox="0 0 56 52" width="56" height="52">
      <path d="M4 16 28 4l24 12-24 12z" fill="var(--color-yellow)" />
      <path d="M4 16v24l24 12V28z" fill="var(--color-blue)" />
      <path d="M52 16v24L28 52V28z" fill="var(--color-green-ink)" />
    </svg>
  ),
  pencil: (
    <svg viewBox="0 0 120 20" width="120" height="20">
      <path d="M0 3h10v14H0z" fill="var(--color-burgundy)" />
      <path d="M10 3h82v14H10z" fill="var(--color-yellow)" />
      <path d="M10 10h82v7H10z" fill="var(--color-yellow-shade)" />
      <path d="m92 3 26 7-26 7z" fill="var(--color-yellow-tint)" />
      <path d="m110 7.8 8 2.2-8 2.2z" fill="var(--color-ink)" />
    </svg>
  ),
  ball: (
    <svg viewBox="0 0 48 48" width="48" height="48">
      <circle cx="24" cy="24" r="24" fill="var(--color-burgundy)" />
      <path d="M24 0v48M0 24h48M7 7c9 9 9 25 0 34M41 7c-9 9-9 25 0 34" fill="none" stroke="var(--color-white)" strokeWidth="2" />
    </svg>
  ),
  flask: (
    <svg viewBox="0 0 48 56" width="48" height="56">
      <path d="M17 0h14v5h-2v16l17 29a4 4 0 0 1-4 6H6a4 4 0 0 1-4-6l17-29V5h-2z" fill="var(--color-soft)" />
      <path d="M12.2 33h23.6L46 50a4 4 0 0 1-4 6H6a4 4 0 0 1-4-6z" fill="var(--color-green)" />
    </svg>
  ),
};

/**
 * What is taught, as books: a pile for each part of the week, the name of a subject on each
 * spine, standing on one shelf with the part's name on its edge. The heading stands in the room
 * above the shorter piles.
 */
export function SubjectShelf({ piles, children }: { piles: Pile[]; children?: ReactNode }) {
  return (
    <div className="shelf" data-piles={piles.length} data-headed={children ? "" : undefined}>
      {children && <div className="shelf-head">{children}</div>}
      {piles.map((pile) => (
        <div key={`${pile.name} ${pile.note ?? ""}`} className="pile" data-tone={pile.tone}>
          <h3 className="pile-name">
            <span>
              {pile.name}
              {pile.note && <small> {pile.note}</small>}
            </span>
          </h3>
          <div className="pile-stack">
            <span className="pile-top" aria-hidden="true">
              {tops[pile.top]}
            </span>
            <ul {...reveal("stagger")}>
              {pile.books.map((book, index) => {
                const { name, note } = typeof book === "string" ? { name: book, note: "" } : book;
                return (
                  <li key={name} className="spine" style={{ "--i": pile.books.length - 1 - index } as CSSProperties}>
                    <span>{name}</span>
                    {note && <small>{note}</small>}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
