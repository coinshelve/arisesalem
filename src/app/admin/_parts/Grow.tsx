"use client";

import type { TextareaHTMLAttributes } from "react";

/**
 * Words written in place, in the type they will be read in: a text box with no edges that is
 * always as tall as what is in it. The same words lie under it, unseen, and hold it open.
 */
export function Grow({ className = "", value, placeholder = "", ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  return (
    <div className={`grow-box ${className}`} data-text={value || placeholder}>
      <textarea rows={1} value={value} placeholder={placeholder} {...rest} />
    </div>
  );
}
