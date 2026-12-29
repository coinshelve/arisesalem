"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useSchool } from "@/components/SchoolProvider";
import { arrivalRef, note } from "@/lib/ads";
import { external } from "@/lib/links";
import { whatsappLink } from "@/lib/settings";

const withRef = (number: string, message: string) => {
  const ref = arrivalRef();
  return whatsappLink(number, ref ? `${message}\n\nRef: ${ref}` : message);
};

/**
 * A link that opens WhatsApp with a message to the admissions office already written.
 *
 * It is an ordinary link, so it works without JavaScript. Once the page is running, a visitor
 * who arrived from an advertisement has that advertisement's name added as a last line of the
 * message (src/lib/ads.ts), where they can see it and remove it.
 */
export function WhatsAppLink({
  message,
  place,
  className,
  children,
}: {
  message: string;
  /** Where on the page the link is, for measuring which one parents use. */
  place: string;
  className?: string;
  children: ReactNode;
}) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const { number } = useSchool().reach.whatsapp;

  // Set on the element itself, after the page has started, so the server's HTML and the first
  // render agree and "open in a new tab" carries the reference too.
  useEffect(() => {
    if (anchor.current) anchor.current.href = withRef(number, message);
  }, [number, message]);

  return (
    <a
      ref={anchor}
      href={whatsappLink(number, message)}
      className={className}
      {...external}
      onClick={(event) => {
        event.currentTarget.href = withRef(number, message);
        note("whatsapp_click", { place });
      }}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** WhatsApp's own mark, in the colour of the text around it. */
export function WhatsAppMark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" className="shrink-0">
      <path
        d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm0 2a7 7 0 1 1-3.6 13l-.4-.2-2.3.6.6-2.2-.2-.4A7 7 0 0 1 12 5zm-2.6 3.3c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.2.8 2.6.6 3.1.6s1.5-.6 1.7-1.2.2-1.1.2-1.2c-.1-.1-.3-.2-.6-.4l-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a5.8 5.8 0 0 1-2.9-2.5c-.2-.3 0-.4.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4z"
        fill="currentColor"
      />
    </svg>
  );
}
