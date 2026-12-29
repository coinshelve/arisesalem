"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { backupPrefix, readBackup } from "./backup";

const subscribe = (changed: () => void) => {
  window.addEventListener("storage", changed);
  return () => window.removeEventListener("storage", changed);
};
/** The names of the posts kept on this device, as one line of text: the same text means nothing has changed. */
const kept = () => {
  try {
    return Object.keys(localStorage)
      .filter((name) => name.startsWith(backupPrefix))
      .map((name) => name.slice(backupPrefix.length))
      .sort()
      .join(" ");
  } catch {
    return "";
  }
};

/** Posts begun on this phone or computer and never saved, so none is lost to a closed window. */
export function Unfinished({ known }: { known: Array<{ id: string; savedAt: string }> }) {
  const ids = useSyncExternalStore(subscribe, kept, () => "");
  const found = ids
    .split(" ")
    .filter(Boolean)
    .flatMap((id) => {
      const backup = readBackup(id);
      const saved = known.find((post) => post.id === id);
      return backup && (!saved || backup.at > Date.parse(saved.savedAt || "1970-01-01")) ? [{ id, title: backup.draft.title || "A post without a title yet" }] : [];
    });
  if (found.length === 0) return null;
  return (
    <section className="notice unfinished" aria-labelledby="unfinished-title">
      <h2 id="unfinished-title">Not saved yet, kept on this device</h2>
      <ul>
        {found.map((entry) => (
          <li key={entry.id}>
            <Link href={`/admin/blog/${entry.id}`} prefetch={false}>
              {entry.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
