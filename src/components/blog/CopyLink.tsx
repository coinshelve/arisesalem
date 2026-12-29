"use client";

import { useState } from "react";

/** Puts an address, or a message, on the clipboard and says so. Where that is not allowed, it is shown to be copied by hand. */
export function CopyLink({ href, what = "link", className = "btn btn-line" }: { href: string; what?: "link" | "message"; className?: string }) {
  const [state, setState] = useState<"" | "copied" | "by-hand">("");
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(href);
            setState("copied");
          } catch {
            setState("by-hand");
          }
        }}
      >
        {state === "copied" ? "Copied" : `Copy the ${what}`}
      </button>
      <span role="status" className={state === "by-hand" ? "text-[0.9375rem] break-all" : "sr-only"}>
        {state === "copied" ? `The ${what} is copied.` : state === "by-hand" ? href : ""}
      </span>
    </>
  );
}
