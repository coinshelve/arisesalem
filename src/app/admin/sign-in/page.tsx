import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignIn } from "./SignIn";
import { Logo } from "@/components/Logo";
import { MIN_PASSWORD_LENGTH, adminPasswordState, isSignedIn, panelPath } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Sign in" };

/** Always drawn for the person asking, never from a stored copy. */
export const dynamic = "force-dynamic";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ to?: string | string[] }> }) {
  const to = panelPath((await searchParams).to);
  if (await isSignedIn()) redirect(to);
  const state = adminPasswordState();
  return (
    <main className="gate">
      <div className="gate-door">
        <Logo alt="ARISE International School of Excellence" sizes="13rem" className="gate-logo" />
        <h1>The school office</h1>
        {state === "ready" ? (
          <SignIn to={to} />
        ) : (
          <div className="notice">
            <p className="font-bold">{state === "missing" ? "The admin panel is not switched on yet." : "The admin password is too short."}</p>
            <p className="mt-2">
              {state === "missing"
                ? "It needs a password before anyone can sign in."
                : `It must be at least ${MIN_PASSWORD_LENGTH} characters long before anyone can sign in.`}{" "}
              Whoever looks after the website sets it in the hosting settings, as an environment variable named <code>ADMIN_PASSWORD</code>, and
              deploys the site again.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
