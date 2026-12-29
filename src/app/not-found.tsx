import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Page not found" };

/** For an address that is nowhere on the site. It stands outside the public pages' layout, so it brings the shell itself. */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundPage />
    </SiteShell>
  );
}
