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

/** The campaign named in this page's address, such as "google / cpc / lkg-january", or an empty string. */
function namedHere() {
  const params = new URLSearchParams(window.location.search);
  const source = params.get("utm_source") || (params.has("gclid") ? "google" : params.has("fbclid") ? "meta" : "");
  const parts = [source, params.get("utm_medium"), params.get("utm_campaign"), params.get("utm_content")];
  return refText(parts.filter(Boolean).join(" / "));
}

/** Keeps the campaign named in the page address, if there is one, for the rest of this tab's visit. */
export function rememberArrival() {
  try {
    const ref = namedHere();
    if (ref) window.sessionStorage.setItem(KEY, ref);
  } catch {
    /* storage is unavailable: the reference is then known on the page they arrived at, and no further */
  }
}

/**
 * The campaign this tab arrived from, or an empty string. The page's own address is read first,
 * so the page a parent lands on knows it straight away, whatever order its parts start in.
 */
export function arrivalRef() {
  try {
    return namedHere() || refText(window.sessionStorage.getItem(KEY) ?? "");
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
