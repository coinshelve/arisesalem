"use client";

import { useId, useSyncExternalStore, type CSSProperties } from "react";

/*
 * The ticks are kept in this browser's local storage, so a parent can come back to the
 * list while gathering papers. Only the names of documents on this list are stored:
 * nothing about the child, and nothing is sent anywhere.
 */
const storageKey = "arise-admission-documents";
const listeners = new Set<() => void>();
let memory = "[]";

function snapshot() {
  try {
    return window.localStorage.getItem(storageKey) ?? memory;
  } catch {
    return memory;
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function save(list: string[]) {
  memory = JSON.stringify(list);
  try {
    window.localStorage.setItem(storageKey, memory);
  } catch {
    // Storage can be switched off; the ticks then last until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

/** A list of admission documents a parent can tick off while gathering them. */
export function DocumentChecklist({ items }: { items: string[] }) {
  const id = useId();
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const ticked = parse(raw).filter((item) => items.includes(item));

  const toggle = (item: string, on: boolean) =>
    save(on ? [...new Set([...ticked, item])] : ticked.filter((entry) => entry !== item));

  return (
    <div className="checklist">
      <p className="checklist-count" aria-live="polite">
        {ticked.length} of {items.length} ready
      </p>
      <div className="checklist-bar" aria-hidden="true">
        <span style={{ "--done": ticked.length / items.length } as CSSProperties} />
      </div>
      <ul>
        {items.map((item, index) => (
          <li key={item}>
            <input
              type="checkbox"
              id={`${id}-${index}`}
              checked={ticked.includes(item)}
              onChange={(event) => toggle(item, event.target.checked)}
            />
            <label htmlFor={`${id}-${index}`}>{item}</label>
          </li>
        ))}
      </ul>
      <p className="checklist-note">Your ticks stay in this browser. Nothing is sent to the school.</p>
    </div>
  );
}
