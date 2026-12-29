/**
 * Takes admission enquiries and visit requests from the form.
 *
 * A checked request goes into the admin panel's enquiry book and on to the school's inbox,
 * WhatsApp and webhook, whichever are set up (src/lib/deliver.ts). The visitor is told it was
 * received only when it has reached the school. With nowhere to send it the form never calls
 * this route; see README, "Enquiries".
 *
 * Nothing about the request is written to logs.
 */
import { NextResponse } from "next/server";
import { canDeliver, deliver } from "@/lib/deliver";
import { minFillMs, readEnquiry, validateEnquiry } from "@/lib/enquiry";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_BODY_BYTES = 4000;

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
  const enquiry = readEnquiry(body);
  if (body?.extra_field || !(Number(body?.elapsed) >= minFillMs[enquiry.via])) return reply(400, "rejected");

  const errors = validateEnquiry(enquiry);
  if (Object.keys(errors).length > 0) return reply(422, "invalid", { errors });

  if (!canDeliver()) return reply(503, "not-configured");

  if (!(await deliver(enquiry))) return reply(502, "failed");

  return reply(200, "received");
}
