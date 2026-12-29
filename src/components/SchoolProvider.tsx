"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Reach } from "@/lib/settings";

type School = {
  /** How to reach the school, as last saved in the admin panel */
  reach: Reach;
  /** Days in the coming weeks the school is closed (YYYY-MM-DD) */
  closed: string[];
};

const Context = createContext<School | null>(null);

/** Gives the parts of a page that run in the browser the school's own details. */
export function SchoolProvider({ value, children }: { value: School; children: ReactNode }) {
  return <Context value={value}>{children}</Context>;
}

export function useSchool() {
  const value = useContext(Context);
  if (!value) throw new Error("useSchool is for the public pages, inside SchoolProvider.");
  return value;
}
