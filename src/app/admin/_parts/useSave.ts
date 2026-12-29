"use client";

import { useEffect, useState, useTransition } from "react";
import type { Saved } from "../_actions/saving";
import type { Problems } from "@/lib/settings";

const unreachable = {
  status: "failed" as const,
  message: "The website could not be reached. Check your connection, then try again. If it goes on, copy what you typed and reload the page.",
};

/** Runs a save and keeps what came of it, for the form to show. */
export function useSave<Value, Extra extends object>(action: (value: Value) => Promise<Saved<Extra>>) {
  const [result, setResult] = useState<Saved<Extra> | null>(null);
  const [saving, start] = useTransition();
  const problems: Problems = result?.status === "invalid" ? result.problems : {};
  return {
    saving,
    result,
    problems,
    clear: () => setResult(null),
    save(value: Value, after?: (saved: Extra) => void) {
      start(async () => {
        const answer: Saved<Extra> = await action(value).catch(() => unreachable);
        setResult(answer);
        if (answer.status === "saved") after?.(answer);
      });
    },
  };
}

/** Asks before the page is closed or left while something typed has not been saved. */
export function useLeaveWarning(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);
}
