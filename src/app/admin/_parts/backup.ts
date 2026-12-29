"use client";

import type { PostPhoto } from "@/lib/blog";

type WordKind = "text" | "heading" | "item";
/** One thing in a post as it is being written. A line of a list is a piece of its own here, so Enter works the same everywhere. */
export type Piece =
  | { key: string; kind: WordKind; text: string; hint?: string }
  | { key: string; kind: "photo"; photo: PostPhoto | null; caption: string; hint?: string };
export type Draft = { title: string; summary: string; date: string; cover: PostPhoto | null; pieces: Piece[] };

/** What has been typed and not yet saved, kept on this phone or computer. */
export type Backup = { at: number; draft: Draft };

export const backupPrefix = "arise-post-";

export function readBackup(id: string): Backup | null {
  try {
    const found = JSON.parse(localStorage.getItem(backupPrefix + id) ?? "null") as Backup | null;
    return found && typeof found.at === "number" && Array.isArray(found.draft?.pieces) ? found : null;
  } catch {
    return null;
  }
}

export function keepBackup(id: string, draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(backupPrefix + id, JSON.stringify({ at: Date.now(), draft }));
    else localStorage.removeItem(backupPrefix + id);
  } catch {
    // A full or closed store on the device costs the safety copy and nothing else.
  }
}
