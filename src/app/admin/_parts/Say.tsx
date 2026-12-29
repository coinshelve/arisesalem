"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Said = { id: number; text: string; undo?: () => void; bad?: boolean };
type Say = (text: string, options?: { undo?: () => void; bad?: boolean }) => void;

const Context = createContext<Say>(() => undefined);
export const useSay = () => useContext(Context);

/** One line at the foot of the screen that says what was just done, with a way to take it back. */
export function SayProvider({ children }: { children: ReactNode }) {
  const [said, setSaid] = useState<Said | null>(null);
  const [held, setHeld] = useState(false);
  const count = useRef(0);

  const say: Say = (text, options) => {
    count.current += 1;
    setSaid({ id: count.current, text, ...options });
  };

  // It goes by itself, but never from under a finger or a reader who is on it.
  useEffect(() => {
    if (!said || held) return;
    const timer = window.setTimeout(() => setSaid(null), said.undo ? 10_000 : 6_000);
    return () => window.clearTimeout(timer);
  }, [said, held]);

  return (
    <Context value={say}>
      {children}
      <div className="said-place" role="status">
        {said && (
          <div
            key={said.id}
            className="said"
            data-bad={said.bad ? "" : undefined}
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <p>{said.text}</p>
            {said.undo && (
              <button
                type="button"
                onClick={() => {
                  said.undo?.();
                  setHeld(false);
                  setSaid(null);
                }}
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </Context>
  );
}
