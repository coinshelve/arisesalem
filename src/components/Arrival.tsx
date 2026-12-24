"use client";

import { useEffect } from "react";
import { note, rememberArrival } from "@/lib/ads";

/**
 * Mounted once in the layout. When a page opens it notes the advertising campaign named in the
 * address, if there is one (src/lib/ads.ts), and announces a press on any telephone link.
 * It draws nothing.
 */
export function Arrival() {
  useEffect(() => {
    rememberArrival();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="tel:"]');
      if (link) note("call_click", { place: link.closest("[data-place]")?.getAttribute("data-place") ?? "page" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
