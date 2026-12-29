import type { ReactNode } from "react";

/** The line at the foot of the screen: how what was typed stands, and the button that saves it. */
export function SaveBar({
  state,
  tone,
  time,
  problem,
  children,
}: {
  state: string;
  /** Nothing yet, or something typed that is not saved. Left out, all is saved. */
  tone?: "new" | "unsaved";
  time?: string;
  problem?: string;
  children: ReactNode;
}) {
  return (
    <div className="save-bar">
      <p className="save-state" data-state={tone}>
        {state}
        {time && <span className="save-time">, {time}</span>}
      </p>
      {problem && (
        <p className="save-problem" role="alert">
          {problem}
        </p>
      )}
      <div className="save-buttons">{children}</div>
    </div>
  );
}
