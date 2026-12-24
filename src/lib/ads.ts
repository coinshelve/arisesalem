/**
 * For advertising campaigns: which advertisement a parent arrived from, and what they then did.
 *
 * Where from. An advertisement's link can name its campaign (utm_source, utm_medium,
 * utm_campaign, utm_content). That name is kept for this browser tab only (session storage,
 * not a cookie, and nothing is sent anywhere) and added to a WhatsApp message or a call-back
 * request the parent chooses to send, so the school can tell which advertisement brought it.
 * A visitor who did not come from such a link has no reference at all.
 *
 * What they did. note() announces a named step (a WhatsApp link pressed, a call-back request
 * sent) on the page. Nothing listens yet: when the school's analytics tags are added, they read
 * these. Until then the announcement goes nowhere.
 *
 * Browser only. Every call is safe where storage is switched off.
 */
import { refText } from "@/lib/enquiry";

const KEY = "arise-ref";

/** Reads the campaign named in the page address, if any, and keeps it for this tab. */
export function rememberArrival() {
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("utm_source") || (params.has("gclid") ? "google" : params.has("fbclid") ? "meta" : "");
    const parts = [source, params.get("utm_medium"), params.get("utm_campaign"), params.get("utm_content")];
    const ref = refText(parts.filter(Boolean).join(" / "));
    if (ref) window.sessionStorage.setItem(KEY, ref);
  } catch {
    /* storage is unavailable: there is simply no reference */
  }
}

/** The campaign this tab arrived from, such as "google / cpc / lkg-january", or an empty string. */
export function arrivalRef() {
  try {
    return refText(window.sessionStorage.getItem(KEY) ?? "");
  } catch {
    return "";
  }
}

/** Announces a step a visitor took, for analytics tags to read once they are added. */
export function note(step: string, detail: Record<string, string> = {}) {
  try {
    const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
    if (Array.isArray(layer)) layer.push({ event: step, ...detail });
    window.dispatchEvent(new CustomEvent("arise:step", { detail: { step, ...detail } }));
  } catch {
    /* never let a measurement break the page */
  }
}
