/**
 * Integration boundary for admission enquiries and visit requests.
 *
 * The website has no database. A checked enquiry is passed to the address in
 * ENQUIRY_WEBHOOK_URL (a CRM, an automation tool or a mail relay). The visitor
 * is told it was received only when that address answers with a 2xx status.
 * Without the variable the forms never call this route; see README, "Enquiries".
 *
 * Nothing about the enquiry is written to logs.
 */
import { NextResponse } from "next/server";
import { readEnquiry, todayInIndia, validateEnquiry } from "@/lib/enquiry";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MIN_FILL_MS = 3000;
const MAX_BODY_BYTES = 8000;

/**
 * Held in memory, so each server instance counts separately. This slows down simple
 * abuse; add platform rate limiting (Vercel Firewall) if the form is targeted.
 */
const attempts = new Map<string, number[]>();

function rateLimited(key: string, now = Date.now()) {
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) attempts.clear();
  return recent.length > MAX_PER_WINDOW;
}

const reply = (status: number, result: string, extra?: Record<string, unknown>) =>
  NextResponse.json({ result, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

/** URL.parse is newer than the oldest Node version this project allows. */
function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && hostOf(origin) !== host) return reply(403, "rejected");

  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415, "rejected");

  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(client)) return reply(429, "too-many");

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return reply(413, "rejected");

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, "rejected");
  }

  // Two quiet checks for automated submissions: a field people cannot see, and speed.
  // A rejection is reported as a failure, never as a success, in case a person trips them.
  if (body?.extra_field || !(Number(body?.elapsed) >= MIN_FILL_MS)) return reply(400, "rejected");

  const enquiry = readEnquiry(body);
  const errors = validateEnquiry(enquiry, todayInIndia());
  if (Object.keys(errors).length > 0) return reply(422, "invalid", { errors });

  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhook) return reply(503, "not-configured");

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.ENQUIRY_WEBHOOK_SECRET && { "X-Enquiry-Secret": process.env.ENQUIRY_WEBHOOK_SECRET }),
      },
      body: JSON.stringify({ ...enquiry, source: "arisesalem website", submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error(`Enquiry webhook answered ${response.status}`);
      return reply(502, "failed");
    }
  } catch (error) {
    console.error(`Enquiry webhook could not be reached: ${error instanceof Error ? error.name : "unknown error"}`);
    return reply(502, "failed");
  }

  return reply(200, "received");
}
