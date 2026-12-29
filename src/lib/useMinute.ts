"use client";

import { useSyncExternalStore } from "react";

const subscribe = (callback: () => void) => {
  const timer = window.setInterval(callback, 15_000);
  return () => window.clearInterval(timer);
};
const current = () => Math.floor(Date.now() / 60_000) * 60_000;
const none = () => null;

/** The present minute, kept up to date, or null before the page is running (and on the server). */
export const useMinute = () => useSyncExternalStore(subscribe, current, none);
