/**
 * Where a checked enquiry or visit request goes. Every one of these that is set up gets it:
 *
 *  - the enquiry book in the admin panel (a store and ADMIN_PASSWORD: src/lib/lead-store.ts);
 *  - an email to the school, through Resend (RESEND_API_KEY and ENQUIRY_EMAIL_TO);
 *  - a WhatsApp message to the school's own number (WHATSAPP_TOKEN, WHATSAPP_PHONE_ID and
 *    WHATSAPP_TO: docs/whatsapp.md);
 *  - a webhook, as JSON (ENQUIRY_WEBHOOK_URL): a Google Sheet (docs/google-sheet.md) or a CRM.
 *
 * A parent is told the request has reached the school only when the book, the email or the
 * webhook accepted it. WhatsApp answers "accepted" before a message is delivered, so it never
 * counts on its own. With none of the three set up, the form has no Submit button: it hands the
 * details to WhatsApp for the parent to send, and says so. See README, "Enquiries".
 *
 * Nothing about a request is written to logs.
 */
import "server-only";
import { after } from "next/server";
import { adminPasswordState } from "@/lib/admin-auth";
import { enquiryMessage, kindNames, type Enquiry } from "@/lib/enquiry";
import { addLead } from "@/lib/lead-store";
import { liveUrl } from "@/lib/seo";
import { dialled } from "@/lib/settings";
import { storeKind } from "@/lib/store";

/** Google can take several seconds to add a row to a sheet that has been idle. */
const TIMEOUT_MS = 12000;

const emailAddress = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]{2,}$/;
const listOf = (value: string | undefined) => (value ?? "").split(",").map((entry) => entry.trim());

const emailKey = () => process.env.RESEND_API_KEY ?? "";
/** Up to five inboxes, separated by commas. */
const emailTo = () => listOf(process.env.ENQUIRY_EMAIL_TO).filter((address) => emailAddress.test(address)).slice(0, 5);
/** Until the school's own domain is verified with Resend, mail can only come from Resend's test address. */
const emailFrom = () => process.env.ENQUIRY_EMAIL_FROM || "ARISE website <onboarding@resend.dev>";
const emailApi = () => process.env.ENQUIRY_EMAIL_API || "https://api.resend.com/emails";

/** Up to three of the school's phones, separated by commas. */
const whatsappTo = () => listOf(process.env.WHATSAPP_TO).map(dialled).filter(Boolean).slice(0, 3);
const whatsappApi = () => process.env.WHATSAPP_API || `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v27.0"}`;

export function deliveryRoutes() {
  return {
    // Without a password nobody could open the book, so it would not have reached anyone.
    book: storeKind() !== null && adminPasswordState() === "ready",
    email: Boolean(emailKey() && emailTo().length > 0),
    webhook: Boolean(process.env.ENQUIRY_WEBHOOK_URL),
    whatsapp: Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID && whatsappTo().length > 0),
  };
}

/** For the admin panel: where each way leads, with nothing secret in it. */
export const deliveryPlaces = () => ({
  email: emailTo(),
  whatsapp: whatsappTo().map((number) => `the number ending in ${number.slice(-4)}`),
  webhook: isGoogleScript(process.env.ENQUIRY_WEBHOOK_URL ?? "") ? "a Google Sheet" : "another system",
});

/** True when the site has somewhere to send a request. The pages read this as they are built. */
export function canDeliver() {
  const routes = deliveryRoutes();
  return routes.book || routes.email || routes.webhook;
}

/** A route that answered, but not with success. Its message holds a status code and nothing else. */
class Refused extends Error {}

const oneLine = (value: string) => value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();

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
  const lines = [
    enquiryMessage(enquiry),
    enquiry.via === "whatsapp" ? "This parent pressed Send on WhatsApp, so the same details may reach you there too." : "",
    `Sent from the ARISE website on ${sentAt(now)}, India time.`,
    deliveryRoutes().book ? `The enquiry book: ${liveUrl}/admin/enquiries` : "",
  ];
  const response = await fetch(emailApi(), {
    method: "POST",
    headers: { Authorization: `Bearer ${emailKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: emailFrom(),
      to: emailTo(),
      // Replying to the email writes to the parent, when they gave an address.
      ...(enquiry.email && { reply_to: enquiry.email }),
      subject: oneLine(`${kindNames[enquiry.kind]}: ${enquiry.grade}, ${enquiry.parentName}`).slice(0, 150),
      text: lines.filter(Boolean).join("\n\n"),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Refused(`the email service answered ${response.status}`);
}

/**
 * A message to the school's own WhatsApp, through Meta's Cloud API. A business may only start a
 * conversation with a template Meta has approved, so the words live there and the details fill
 * its six blanks, in this order (docs/whatsapp.md).
 */
async function byWhatsApp(enquiry: Enquiry, now: Date) {
  const blanks = [kindNames[enquiry.kind], enquiry.grade, enquiry.parentName, enquiry.phone, enquiry.email || "not given", sentAt(now)];
  const results = await Promise.all(
    whatsappTo().map((to) =>
      fetch(`${whatsappApi()}/${process.env.WHATSAPP_PHONE_ID}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to,
          type: "template",
          template: {
            name: process.env.WHATSAPP_TEMPLATE || "website_enquiry",
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
            components: [{ type: "body", parameters: blanks.map((blank) => ({ type: "text", text: oneLine(blank).slice(0, 120) })) }],
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }),
    ),
  );
  const refused = results.find((response) => !response.ok);
  if (refused) throw new Refused(`WhatsApp answered ${refused.status}`);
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

/** Only a status code or the kind of failure is logged: an error's own message could name an address. */
function report(route: RouteName | "the enquiry book", reason: unknown) {
  const words = reason instanceof Refused ? reason.message : reason instanceof Error ? reason.name : "unknown error";
  console.error(`Enquiry not delivered by ${route}: ${words}`);
}

type RouteName = "email" | "webhook" | "whatsapp";

/** Every message that goes out for a request, each on its own way. */
function messagesFor(enquiry: Enquiry, now: Date) {
  const routes = deliveryRoutes();
  const messages: Array<{ route: RouteName; sending: Promise<void> }> = [];
  if (routes.email) messages.push({ route: "email", sending: byEmail(enquiry, now) });
  if (routes.webhook) messages.push({ route: "webhook", sending: byWebhook(enquiry, now) });
  // A parent who pressed the WhatsApp button is writing to that number already.
  if (routes.whatsapp && enquiry.via === "form") messages.push({ route: "whatsapp", sending: byWhatsApp(enquiry, now) });
  return messages;
}

/** Sends a request on to the school's inbox, WhatsApp and webhook. True when an inbox or the webhook took it. */
async function sendOn(enquiry: Enquiry, now: Date) {
  const messages = messagesFor(enquiry, now);
  const results = await Promise.allSettled(messages.map(({ sending }) => sending));
  results.forEach((result, index) => {
    if (result.status === "rejected") report(messages[index].route, result.reason);
  });
  return results.some((result, index) => result.status === "fulfilled" && messages[index].route !== "whatsapp");
}

export type RouteReport = { route: RouteName; ok: boolean; text: string };

const arrived: Record<RouteName, string> = {
  email: "Accepted. Look in the inbox, and in the spam folder the first time.",
  webhook: "Accepted. The sheet should have a new row.",
  whatsapp: "Accepted by WhatsApp. It should reach the phone within a minute.",
};

/** For the admin panel: one marked test enquiry by every route except the book, and how each answered. */
export async function sendTest(): Promise<RouteReport[]> {
  const test: Enquiry = {
    kind: "enquiry",
    via: "form",
    grade: "Grade 1",
    parentName: "Test from the admin panel",
    phone: "00000 00000",
    email: "",
    ref: "test, please ignore",
    page: "/admin",
  };
  const messages = messagesFor(test, new Date());
  const results = await Promise.allSettled(messages.map(({ sending }) => sending));
  return messages.map(({ route }, index) => {
    const result = results[index];
    if (result.status === "fulfilled") return { route, ok: true, text: arrived[route] };
    const reason = result.reason instanceof Refused ? result.reason.message : "there was no answer in time";
    return { route, ok: false, text: `Not sent: ${reason}.` };
  });
}

/**
 * Delivers a request by every route that is set up. True when it has reached the school. Once it
 * is in the enquiry book the parent is answered straight away, and the messages to the office go
 * out just after; without the book, the parent waits for one of the others to accept it.
 */
export async function deliver(enquiry: Enquiry): Promise<boolean> {
  const now = new Date();
  if (deliveryRoutes().book) {
    try {
      await addLead(enquiry, now);
      after(() => sendOn(enquiry, now));
      return true;
    } catch (error) {
      report("the enquiry book", error);
    }
  }
  return sendOn(enquiry, now);
}
