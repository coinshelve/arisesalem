/**
 * Sign-in for the admin panel (/admin).
 *
 * There is one password, kept in the hosting environment as ADMIN_PASSWORD and never in the
 * repository. Signing in sets one cookie, readable only by the server and sent only to /admin,
 * that holds an expiry time and a signature made with a key derived from the password. So there
 * is nothing to store on the server, and changing the password signs everyone out.
 *
 * Every admin page, action and address checks the cookie for itself (requireAdmin, isSignedIn): a
 * page reached from another one is not checked by the layout around it, and showing a form only to
 * someone who is signed in is not what protects it.
 */
import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "arise_admin";
const SESSION_HOURS = 12;
/** A shorter password is refused outright, so a weak one cannot be set by mistake. */
export const MIN_PASSWORD_LENGTH = 12;

const password = () => process.env.ADMIN_PASSWORD ?? "";

/** "ready", or what is wrong with the password as configured. */
export function adminPasswordState(): "ready" | "missing" | "short" {
  if (!password()) return "missing";
  return password().length >= MIN_PASSWORD_LENGTH ? "ready" : "short";
}

const sessionKey = () => createHmac("sha256", password()).update("arise-admin-session-v1").digest();
const signature = (expires: string) => createHmac("sha256", sessionKey()).update(expires).digest("base64url");

const sameBytes = (a: string, b: string) => {
  // Compared as digests, so the time taken says nothing about either value or its length.
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
};

/** True when the request carries a session cookie that this server signed and that has not expired. */
export async function isSignedIn() {
  if (adminPasswordState() !== "ready") return false;
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const [expires, mac, ...rest] = value.split(".");
  if (!expires || !mac || rest.length > 0 || !/^\d{13}$/.test(expires)) return false;
  if (!sameBytes(mac, signature(expires))) return false;
  return Number(expires) > Date.now();
}

/** The pages of the panel a sign-in may lead back to. */
const panelPage = /^\/admin(\/[a-z0-9-]+){0,3}$/;
export const panelPath = (value: unknown) => (typeof value === "string" && panelPage.test(value) && value !== "/admin/sign-in" ? value : "/admin");

/** For the top of every admin page: anyone not signed in goes to the sign-in, and comes back to `here` after. */
export async function requireAdmin(here = "/admin") {
  if (!(await isSignedIn())) redirect(here === "/admin" ? "/admin/sign-in" : `/admin/sign-in?to=${encodeURIComponent(here)}`);
}

/* Wrong passwords are counted per address and in total, in memory. Each server instance counts
   separately, so this slows guessing rather than ending it: the length of the password is what
   makes guessing hopeless. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 5;
const MAX_FAILURES_OVERALL = 40;
const failures = new Map<string, number[]>();

const recent = (key: string, now: number) => (failures.get(key) ?? []).filter((time) => now - time < WINDOW_MS);

function locked(address: string, now: number) {
  return recent(address, now).length >= MAX_FAILURES || recent("*", now).length >= MAX_FAILURES_OVERALL;
}

function noteFailure(address: string, now: number) {
  for (const key of [address, "*"]) failures.set(key, [...recent(key, now), now]);
  if (failures.size > 2000) failures.clear();
}

export type SignInResult = "ok" | "wrong" | "locked" | "unavailable";

export async function signIn(attempt: string): Promise<SignInResult> {
  if (adminPasswordState() !== "ready") return "unavailable";
  const requestHeaders = await headers();
  const address = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  if (locked(address, now)) return "locked";

  if (!attempt || !sameBytes(attempt, password())) {
    noteFailure(address, now);
    // A short wait, so each wrong guess costs time whatever instance answers it.
    await new Promise((resolve) => setTimeout(resolve, 600));
    return "wrong";
  }

  const expires = String(now + SESSION_HOURS * 60 * 60 * 1000);
  (await cookies()).set(COOKIE, `${expires}.${signature(expires)}`, {
    httpOnly: true,
    // Secure wherever the site is served over HTTPS; a developer's http://localhost still works.
    secure: requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_HOURS * 60 * 60,
  });
  return "ok";
}

export async function signOut() {
  (await cookies()).set(COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/admin", maxAge: 0 });
}
