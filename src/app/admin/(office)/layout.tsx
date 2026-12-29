import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "../_actions/session";
import { KeepFresh } from "../_parts/KeepFresh";
import { OfficeNav } from "../_parts/OfficeNav";
import { SayProvider } from "../_parts/Say";
import { Logo } from "@/components/Logo";
import { isSignedIn } from "@/lib/admin-auth";
import { loadBook } from "@/lib/lead-store";
import { newTab } from "@/lib/links";
import { storeKind } from "@/lib/store";

export const dynamic = "force-dynamic";

/** The frame around every page of the panel. Each page inside checks the sign-in for itself. */
export default async function OfficeLayout({ children }: { children: ReactNode }) {
  // Not signed in: the page inside sends the visitor to the sign-in, and nothing is read for them.
  if (!(await isSignedIn())) return children;
  const book = await loadBook().catch(() => []);
  const waiting = book.filter((lead) => lead.status === "new").length;

  return (
    <SayProvider>
      <div className="office">
        <a href="#main" className="office-skip">
          Skip to content
        </a>
        <header className="office-top">
          <Link href="/admin" className="office-logo">
            <Logo alt="ARISE admin, the desk" sizes="9rem" />
          </Link>
          <Link href="/" prefetch={false} className="office-out" {...newTab}>
            Open the website
            <span className="sr-only"> (opens in a new tab)</span>
          </Link>
        </header>
        <OfficeNav waiting={waiting} />
        <main id="main" tabIndex={-1} className="office-main">
          {!storeKind() && (
            <div className="notice notice-error office-warning" role="alert">
              <p className="font-bold">There is nowhere to save yet</p>
              <p className="mt-1">
                The website needs a store of its own for enquiries, posts and settings. Whoever looks after the website connects a private Blob
                store to the project in the hosting settings and deploys the site again. Until then nothing typed here can be kept.
              </p>
            </div>
          )}
          {children}
        </main>
        <form action={signOutAction} className="office-leave">
          <button type="submit">Sign out</button>
        </form>
      </div>
      <KeepFresh waiting={waiting} />
    </SayProvider>
  );
}
