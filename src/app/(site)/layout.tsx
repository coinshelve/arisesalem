import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";

// Every public page is built ahead of time and again once a day, so a notice, a special day or a
// new school year appears on its date. A save in the admin panel rebuilds them at once.
export const revalidate = 86400;

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
