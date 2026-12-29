"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const EVERY = 60_000;

/**
 * Keeps an open panel up to date: it looks for new enquiries every minute while it is on the
 * screen, and the moment somebody comes back to it. The number waiting shows in the browser tab.
 */
export function KeepFresh({ waiting }: { waiting: number }) {
  const router = useRouter();

  useEffect(() => {
    let last = Date.now();
    const look = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < EVERY / 2) return;
      last = Date.now();
      router.refresh();
    };
    const timer = window.setInterval(look, EVERY);
    document.addEventListener("visibilitychange", look);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [router]);

  useEffect(() => {
    const plain = document.title.replace(/^\(\d+\) /, "");
    document.title = waiting > 0 ? `(${waiting}) ${plain}` : plain;
  });

  return null;
}
