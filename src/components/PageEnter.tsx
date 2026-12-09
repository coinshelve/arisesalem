"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

/**
 * Eases the new page in after a navigation inside the site. The first page load is
 * left alone, and nothing moves for visitors who ask for reduced motion.
 */
export function PageEnter() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const root = document.documentElement;
    if (!root.hasAttribute("data-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById("main")?.animate(
      [
        { opacity: 0, transform: "translateY(0.75rem)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
    );
  }, [pathname]);

  return null;
}
