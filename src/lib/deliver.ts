/**
 * Where a checked enquiry or visit request goes.
 *
 * The website keeps no copy. It can pass a request on in two ways, either or both:
 *
 *  - by email to the school, through Resend (RESEND_API_KEY and ENQUIRY_EMAIL_TO);
 *  - to a webhook, as JSON (ENQUIRY_WEBHOOK_URL): the school's Google Sheet, whose script also
 *    emails the school (docs/google-sheet.md), or a CRM.
 *
 * A parent is told the request has reached the school only when at least one of them accepted
 * it. With neither set, the forms never call the server: they hand the details to WhatsApp or
 * email for the parent to send, and say so. See README, "Enquiries".
 *
 * Nothing about a request is written to logs.
 */
import "server-only";
import { enquiryMessage, type Enquiry } from "@/lib/enquiry";

/** Google can take several seconds to add a row to a sheet that has been idle. */
const TIMEOUT_MS = 12000;

const emailAddress = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]{2,}$/;

const emailKey = () => process.env.RESEND_API_KEY ?? "";
/** Up to five inboxes, separated by commas. */
const emailTo = () =>
  (process.env.ENQUIRY_EMAIL_TO ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter((address) => emailAddress.test(address))
    .slice(0, 5);
/** Until the school's own domain is verified with Resend, mail can only come from Resend's test address. */
const emailFrom = () => process.env.ENQUIRY_EMAIL_FROM || "ARISE website <onboarding@resend.dev>";
const emailApi = () => process.env.ENQUIRY_EMAIL_API || "https://api.resend.com/emails";

export function deliveryRoutes() {
  return {
    email: Boolean(emailKey() && emailTo().length > 0),
    webhook: Boolean(process.env.ENQUIRY_WEBHOOK_URL),
  };
}

/** True when the site has somewhere to send a request. The pages read this as they are built. */
export function canDeliver() {
  const routes = deliveryRoutes();
  return routes.email || routes.webhook;
}

/** A route that answered, but not with success. Its message holds a status code and nothing else. */
class Refused extends Error {}

const oneLine = (value: string) => value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();

const subjects: Record<Enquiry["kind"], string> = {
  visit: "Campus visit request",
  enquiry: "Admission enquiry",
};

const sentAt = (now: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(now);

async function byEmail(enquiry: Enquiry, now: Date) {
  const response = await fetch(emailApi(), {
    method: "POST",
    headers: { Authorization: `Bearer ${emailKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: emailFrom(),
      to: emailTo(),
      // Replying to the email writes to the parent, when they gave an address.
      ...(enquiry.email && { reply_to: enquiry.email }),
      subject: oneLine(`${subjects[enquiry.kind]}: ${enquiry.grade}, ${enquiry.parentName}`).slice(0, 150),
      text: `${enquiryMessage(enquiry)}\n\nSent from the ARISE website on ${sentAt(now)}, India time.`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Refused(`the email service answered ${response.status}`);
}

/** A Google Sheet's script (docs/google-sheet.md) answers at this address. */
const isGoogleScript = (address: string) => /^https:\/\/script\.google\.com\//.test(address);

async function byWebhook(enquiry: Enquiry, now: Date) {
  const address = process.env.ENQUIRY_WEBHOOK_URL as string;
  const secret = process.env.ENQUIRY_WEBHOOK_SECRET;
  const google = isGoogleScript(address);
  const response = await fetch(address, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(secret && { "X-Enquiry-Secret": secret }),
    },
    body: JSON.stringify({
      ...enquiry,
      source: "arisesalem website",
      submittedAt: now.toISOString(),
      // A Google script cannot read a request's headers, so there the secret travels in the body.
      ...(google && secret && { secret }),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Refused(`the webhook answered ${response.status}`);
  // Google answers 200 even when a script fails or its address is wrong, so its own word is needed.
  if (google) {
    const answer = (await response.json().catch(() => null)) as { saved?: boolean } | null;
    if (answer?.saved !== true) throw new Refused("the Google Sheet did not confirm the row was saved");
  }
}

/**
 * Sends a request by every route that is set. True when at least one accepted it. A route that
 * fails is noted in the server log by name and status only, never with the request itself.
 */
export async function deliver(enquiry: Enquiry): Promise<boolean> {
  const routes = deliveryRoutes();
  const now = new Date();
  const attempts: Array<[string, Promise<void>]> = [];
  if (routes.email) attempts.push(["email", byEmail(enquiry, now)]);
  if (routes.webhook) attempts.push(["webhook", byWebhook(enquiry, now)]);

  const results = await Promise.allSettled(attempts.map(([, attempt]) => attempt));
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      // Only a status code or the kind of failure: an error's own message could name an address.
      const reason =
        result.reason instanceof Refused ? result.reason.message : result.reason instanceof Error ? result.reason.name : "unknown error";
      console.error(`Enquiry not delivered by ${attempts[index][0]}: ${reason}`);
    }
  });
  return results.some((result) => result.status === "fulfilled");
}
