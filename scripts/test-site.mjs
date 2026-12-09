/**
 * Checks the built site in a real browser: pages, metadata, structured data, links,
 * redirects, accessibility, forms, keyboard use, reduced motion, no-JavaScript and the
 * visitor journeys the site was designed around.
 *
 *   npm run build && npm run start -- --port 3100      (in one terminal)
 *   npm run test:site                                  (in another)
 *
 * To test delivery of enquiries as well, build and start a second copy with
 * ENQUIRY_WEBHOOK_URL=http://127.0.0.1:3199/hook and ENQUIRY_WEBHOOK_SECRET=test-secret,
 * then run: CONFIGURED_URL=http://localhost:3101 npm run test:site -- --delivery-only
 */
import { createServer } from "node:http";
import { mkdir, writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { launch } from "./browser.mjs";

const base = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const siteUrl = (process.env.SITE_URL ?? "https://arisesalem.com").replace(/\/$/, "");
const deliveryOnly = process.argv.includes("--delivery-only");
const results = [];
const notes = [];

const check = (group, name, ok, detail = "") => results.push({ group, name, ok: Boolean(ok), detail });

/** A progress line on stderr, so a long run shows where it is. */
const started = Date.now();
const progress = (label) => process.stderr.write(`[${Math.round((Date.now() - started) / 1000)}s] ${label}\n`);

/** Runs one scenario and records a failure, not a crash, if it throws. */
async function scenario(group, name, run) {
  progress(`${group}: ${name}`);
  try {
    await run();
  } catch (error) {
    check(group, name, false, error.message.split("\n")[0]);
  }
}

const browser = await launch();

async function open(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 860 },
    reducedMotion: "reduce",
    ...options,
  });
  const page = await context.newPage();
  const problems = [];
  // Only this site's own errors count: the Google map on the home page logs its own messages.
  const own = (url) => !url || url.startsWith(base);
  page.on("console", (message) => message.type() === "error" && own(message.location().url) && problems.push(`console: ${message.text()}`));
  page.on("pageerror", (error) => problems.push(`script error: ${error.message}`));
  page.on("response", (response) => response.status() >= 400 && own(response.url()) && problems.push(`${response.status()} ${response.url()}`));
  return { context, page, problems };
}

async function visit(page, path) {
  const response = await page.goto(base + path, { waitUntil: "load", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  return response;
}

const validEnquiry = {
  kind: "enquiry",
  parentName: "Test Parent",
  phone: "98765 43210",
  email: "",
  grade: "LKG",
  contactMethod: "Phone call",
  message: "",
  consent: true,
  elapsed: 6000,
};

async function api(url, body, headers = {}) {
  const response = await fetch(`${url}/api/enquiry`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json().catch(() => null) };
}

/**
 * Walks the guided form from its first step. `through` says where to stop: "details" leaves the
 * reader on the details step with everything filled in, otherwise it ends on the last step with
 * the agreement ticked, ready to send. A visit asks for a day first, so it picks the first open day.
 */
async function fillEnquiry(page, { name = "Test Parent", phone = "98765 43210", grade = "LKG", visit = false, contact, through } = {}) {
  const next = async () => {
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.waitForTimeout(120);
  };
  await page.getByRole("radio", { name: grade, exact: true }).check();
  await next();
  if (visit) {
    await page.locator(".chip-day").first().click();
    await next();
  }
  await page.getByLabel("Parent or guardian name").fill(name);
  await page.getByLabel("Phone number").fill(phone);
  if (contact) await page.getByRole("radio", { name: contact, exact: true }).check();
  if (through === "details") return;
  await next();
  await page.getByRole("checkbox").check();
}

/* ------------------------------------------------------------------ delivery */
async function delivery(url) {
  const received = [];
  const stub = createServer((request, response) => {
    let data = "";
    request.on("data", (chunk) => (data += chunk));
    request.on("end", () => {
      const body = JSON.parse(data || "{}");
      received.push({ headers: request.headers, body });
      response.writeHead(body.parentName === "Webhook Failure" ? 500 : 200);
      response.end();
    });
  });
  await new Promise((resolve) => stub.listen(3199, "127.0.0.1", resolve));

  // The second server may still be starting.
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await fetch(url).then((r) => r.ok, () => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  await scenario("delivery", "accepted enquiry is confirmed", async () => {
    const { context, page } = await open();
    await page.goto(`${url}/admissions/enquiry`, { waitUntil: "load" });
    await page.waitForTimeout(3300); // the form refuses submissions faster than a person
    await fillEnquiry(page);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await page.getByText("Your enquiry has reached the school").waitFor({ timeout: 10000 });
    const sent = received.at(-1);
    check("delivery", "accepted enquiry is confirmed", sent?.body.parentName === "Test Parent" && sent.body.grade === "LKG");
    check("delivery", "webhook receives the shared secret", sent?.headers["x-enquiry-secret"] === "test-secret");
    check("delivery", "no child name or other extra data is sent", !("extra_field" in (sent?.body ?? {})) && !("childName" in (sent?.body ?? {})));
    await context.close();
  });

  await scenario("delivery", "failed delivery is never reported as success", async () => {
    const { context, page } = await open();
    await page.goto(`${url}/admissions/enquiry`, { waitUntil: "load" });
    await page.waitForTimeout(3300);
    await fillEnquiry(page, { name: "Webhook Failure" });
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await page.getByText("Your details were not sent").waitFor({ timeout: 10000 });
    check("delivery", "failed delivery is never reported as success", (await page.getByText("has reached the school").count()) === 0);
    await context.close();
  });

  stub.close();
}

/* --------------------------------------------------------------------- pages */
async function pages() {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  check("pages", "sitemap lists the pages", paths.length >= 25, `${paths.length} URLs`);

  const robots = await (await fetch(`${base}/robots.txt`)).text();
  check("pages", "robots.txt points to the sitemap", robots.includes(`${siteUrl}/sitemap.xml`));

  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const links = new Map(); // href -> first page that used it
  const ids = new Map();
  const axeViolations = new Map();
  const mediaFiles = new Set();

  for (const path of paths) {
    progress(`page ${path}`);
    const { context, page, problems } = await open();
    const response = await visit(page, path);
    check("pages", `${path} responds 200`, response.status() === 200, String(response.status()));

    const data = await page.evaluate(() => {
      const meta = (selector, attribute = "content") => document.querySelector(selector)?.getAttribute(attribute) ?? "";
      const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map((node) => node.textContent);
      return {
        lang: document.documentElement.lang,
        title: document.title,
        description: meta('meta[name="description"]'),
        canonical: meta('link[rel="canonical"]', "href"),
        ogTitle: meta('meta[property="og:title"]'),
        ogImage: meta('meta[property="og:image"]'),
        h1: document.querySelectorAll("h1").length,
        headings: [...document.querySelectorAll("main h1, main h2, main h3, main h4")].map((node) => Number(node.tagName[1])),
        jsonLd,
        missingAlt: [...document.images].filter((image) => !image.hasAttribute("alt")).length,
        unsized: [...document.querySelectorAll("main img")].filter((image) => !image.width && !image.getAttribute("width")).length,
        text: `${document.title} ${meta('meta[name="description"]')} ${document.body.textContent} ${[...document.images].map((i) => i.alt).join(" ")}`,
        // What a reader sees or hears: no scripts or class names, but alternative text and labels.
        words: `${document.title} ${meta('meta[name="description"]')} ${document.body.innerText} ${[...document.querySelectorAll("img[alt], [aria-label]")].map((node) => node.getAttribute("alt") ?? node.getAttribute("aria-label")).join(" ")}`,
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        // Links to other sites must open in a new tab and carry rel="nofollow noopener".
        looseExternal: [...document.querySelectorAll('a[href^="http"]')]
          .filter((a) => new URL(a.href).origin !== location.origin)
          .filter((a) => {
            const rel = a.rel.split(/\s+/);
            return !(a.target === "_blank" && rel.includes("nofollow") && rel.includes("noopener"));
          })
          .map((a) => a.getAttribute("href")),
        ids: [...document.querySelectorAll("[id]")].map((node) => node.id),
        // Every photograph file the page refers to, in any size or format.
        media: [...document.querySelectorAll("img, source")]
          .flatMap((node) => [
            node.getAttribute("src"),
            ...(node.getAttribute("srcset") ?? "").split(",").map((candidate) => candidate.trim().split(/\s+/)[0]),
          ])
          .filter((src) => src?.startsWith("/")),
      };
    });

    ids.set(path, new Set(data.ids));
    for (const src of data.media) mediaFiles.add(src);
    for (const href of data.links) if (!links.has(href)) links.set(href, path);

    check("metadata", `${path} language`, data.lang === "en-IN", data.lang);
    check("metadata", `${path} title`, data.title.length > 0 && data.title.length <= 70, `${data.title.length}: ${data.title}`);
    check("metadata", `${path} title is unique`, !seenTitles.has(data.title), seenTitles.get(data.title) ?? "");
    check("metadata", `${path} description`, data.description.length >= 60 && data.description.length <= 175, `${data.description.length} characters`);
    check("metadata", `${path} description is unique`, !seenDescriptions.has(data.description), seenDescriptions.get(data.description) ?? "");
    seenTitles.set(data.title, path);
    seenDescriptions.set(data.description, path);
    const canonical = path === "/" ? `${siteUrl}/` : `${siteUrl}${path}`;
    const trim = (url) => url.replace(/\/$/, "");
    check("metadata", `${path} canonical`, trim(data.canonical) === trim(canonical), data.canonical);
    check("metadata", `${path} social preview`, data.ogTitle && data.ogImage);

    check("structure", `${path} has one h1`, data.h1 === 1, `${data.h1}`);
    const skipped = data.headings.findIndex((level, index) => index > 0 && level - data.headings[index - 1] > 1);
    check("structure", `${path} heading levels do not skip`, skipped === -1, skipped === -1 ? "" : data.headings.join(","));
    check("links", `${path} external links are nofollow and open in a new tab`, data.looseExternal.length === 0, data.looseExternal.slice(0, 3).join(", "));
    check("images", `${path} every image has alt text`, data.missingAlt === 0, `${data.missingAlt} missing`);
    check("images", `${path} images reserve their space`, data.unsized === 0, `${data.unsized} unsized`);

    check("writing", `${path} has no em dash`, !/[—―]/.test(data.text));
    const filler = data.text.match(/empower|unlock|limitless|take flight|bright futures?|nurturing excellence|discover the extraordinary|world[- ]class|holistic development/i);
    check("writing", `${path} avoids filler phrases`, !filler, filler?.[0] ?? "");
    // Pages describe what is there; they never tell the visitor to click, tap or scroll.
    const instruction = data.words.match(
      /\b(click(?:ing|ed|s)?|tap(?:ping|ped|s)?|scroll(?:ing|ed|s)?|swip(?:e|ing|ed|es)|hover(?:ing|ed|s)?|drag(?:ging|ged|s)?|explor(?:e|ing|ed|es)|(?:un)?fold(?:ing|ed|s)?|turn the page)\b/i,
    );
    check("writing", `${path} describes rather than instructs`, !instruction, instruction?.[0] ?? "");

    let types = [];
    let valid = true;
    for (const block of data.jsonLd) {
      try {
        const parsed = JSON.parse(block);
        types.push(...(parsed["@graph"] ?? [parsed]).map((node) => node["@type"]));
      } catch {
        valid = false;
      }
    }
    const wanted = ["School", "WebSite", ...(path === "/" ? [] : ["BreadcrumbList"])];
    check("structured data", `${path} JSON-LD`, valid && wanted.every((type) => types.includes(type)), types.join(", "));
    check("structured data", `${path} no ratings or reviews`, !data.jsonLd.join("").match(/aggregateRating|"Review"|ratingValue/));

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    for (const violation of axe.violations) {
      const entry = axeViolations.get(violation.id) ?? { help: violation.help, pages: new Set(), example: violation.nodes[0]?.target.join(" ") };
      entry.pages.add(path);
      axeViolations.set(violation.id, entry);
    }
    check("accessibility", `${path} axe (desktop)`, axe.violations.length === 0, axe.violations.map((v) => v.id).join(", "));

    // Scroll through at a reading pace so lazy photographs are requested, then look for any that
    // failed. One never requested (outside a sideways strip, say) is not counted here: every file
    // a page refers to is checked once the pages are done.
    const broken = await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 200));
      }
      const shown = [...document.images].filter((image) => image.getClientRects().length);
      await Promise.race([
        Promise.all(shown.map((image) => (image.complete ? null : new Promise((r) => (image.onload = image.onerror = r))))),
        new Promise((r) => setTimeout(r, 8000)),
      ]);
      return shown.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.currentSrc || image.src);
    });
    check("images", `${path} all photographs load`, broken.length === 0, broken.slice(0, 3).join(", "));
    check("console", `${path} no errors or failed requests`, problems.length === 0, problems.slice(0, 3).join(" | "));
    await context.close();

    const mobile = await open({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
    await visit(mobile.page, path);
    // Compared with the device width: a phone browser widens its own viewport to fit overflowing content.
    const overflow = await mobile.page.evaluate(() => document.documentElement.scrollWidth - 360);
    check("responsive", `${path} no sideways scroll at 360px`, overflow <= 0, `${overflow}px`);
    const axeMobile = await new AxeBuilder({ page: mobile.page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    check("accessibility", `${path} axe (360px)`, axeMobile.violations.length === 0, axeMobile.violations.map((v) => v.id).join(", "));
    await mobile.context.close();
  }

  const missingMedia = [];
  for (const src of mediaFiles) {
    const response = await fetch(base + src, { method: "HEAD" }).catch(() => null);
    if (!response?.ok) missingMedia.push(src);
  }
  check("images", `every photograph file exists (${mediaFiles.size} files)`, mediaFiles.size > 0 && missingMedia.length === 0, missingMedia.slice(0, 3).join(", "));

  for (const [id, entry] of axeViolations) {
    notes.push(`axe ${id}: ${entry.help} (${entry.pages.size} page(s), for example ${[...entry.pages][0]} at ${entry.example})`);
  }

  // Links
  for (const [href, from] of links) {
    if (/^(tel:|mailto:|https:\/\/wa\.me)/.test(href)) continue;
    if (/^https?:/.test(href)) {
      if (!href.startsWith("https://arisesalem.com/")) continue;
      const response = await fetch(href, { method: "HEAD" }).catch(() => null);
      check("links", `${href} (held on the previous site)`, response?.ok, response ? String(response.status) : "unreachable");
      continue;
    }
    const url = new URL(href, `${base}${from}`);
    const anchor = decodeURIComponent(url.hash.slice(1));
    if (ids.has(url.pathname)) {
      if (anchor) check("links", `${href} anchor exists`, ids.get(url.pathname).has(anchor), `used on ${from}`);
      continue;
    }
    const response = await fetch(url, { method: "HEAD" });
    check("links", `${href} responds`, response.ok, `${response.status}, used on ${from}`);
  }
  check("links", "internal links were collected", links.size > 40, `${links.size}`);
}

/* --------------------------------------------------------- server behaviour */
async function server() {
  const redirects = {
    "/index.html": "/",
    "/about.html": "/about",
    "/mgmt-team.html": "/about#leadership",
    "/class-wise.html": "/academics/curriculum",
    "/prekg-kg2.html": "/academics/early-years",
    "/grade1-5.html": "/academics/primary",
    "/grade6-10.html": "/academics/secondary",
    "/grade11-12.html": "/academics/senior-secondary",
    "/neet-jee.html": "/academics/senior-secondary#neet-jee",
    "/campus-life.html": "/campus",
    "/life-arise.html": "/life-at-arise",
    "/gallery.html": "/gallery",
    "/public-disclosure.html": "/resources/mandatory-public-disclosure",
    "/contact.html": "/contact",
    "/application-form.html": "/admissions/enquiry",
  };
  for (const [from, to] of Object.entries(redirects)) {
    const response = await fetch(base + from, { redirect: "manual" });
    check("redirects", `${from} to ${to}`, response.status === 308 && response.headers.get("location") === to, `${response.status} ${response.headers.get("location")}`);
  }

  const missing = await fetch(`${base}/no-such-page`);
  check("pages", "unknown address returns 404", missing.status === 404, String(missing.status));

  const headers = (await fetch(`${base}/`)).headers;
  check("security", "security headers are set", headers.get("x-content-type-options") === "nosniff" && headers.get("x-frame-options") === "SAMEORIGIN");

  const ip = (n) => ({ "x-forwarded-for": `203.0.113.${n}` });
  const expect = async (name, result, status, label) =>
    check("enquiry API", name, result.status === status && result.body?.result === label, `${result.status} ${result.body?.result}`);

  await expect("refuses another website's request", await api(base, validEnquiry, { ...ip(1), Origin: "https://example.org" }), 403, "rejected");
  await expect("refuses non-JSON", await api(base, "a=1", { ...ip(2), "Content-Type": "application/x-www-form-urlencoded" }), 415, "rejected");
  await expect("refuses the hidden field", await api(base, { ...validEnquiry, extra_field: "x" }, ip(3)), 400, "rejected");
  await expect("refuses instant submissions", await api(base, { ...validEnquiry, elapsed: 200 }, ip(4)), 400, "rejected");
  await expect("checks the fields again", await api(base, { ...validEnquiry, phone: "12", consent: false }, ip(5)), 422, "invalid");
  await expect("does not claim receipt without a destination", await api(base, validEnquiry, ip(6)), 503, "not-configured");
  let last;
  for (let n = 0; n < 6; n += 1) last = await api(base, validEnquiry, ip(7));
  await expect("limits repeated requests", last, 429, "too-many");
}

/* --------------------------------------------------------------------- forms */
async function forms() {
  await scenario("forms", "empty submission explains each problem", async () => {
    const { context, page } = await open();
    await visit(page, "/admissions/enquiry");
    // Step one needs a class.
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByText("Please check one detail.").waitFor({ timeout: 5000 });
    check("forms", "the first step says which class is missing", (await page.locator("#enquiry-grade-error").count()) === 1);
    check("forms", "focus moves to the error summary", await page.evaluate(() => document.activeElement?.className.includes("notice-error")));
    await page.locator(".notice-error a").first().click();
    check("forms", "error links move focus to the field", await page.evaluate(() => document.activeElement?.id === "enquiry-grade"));
    // Step two needs a name and a number.
    await page.getByRole("radio", { name: "LKG", exact: true }).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByLabel("Parent or guardian name").waitFor();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByText("Please check 2 details.").waitFor({ timeout: 5000 });
    const invalid = await page.evaluate(() => [...document.querySelectorAll('[aria-invalid="true"]')].map((n) => n.getAttribute("name")));
    check("forms", "empty submission explains each problem", invalid.join() === "parentName,phone", invalid.join(", "));
    await page.getByRole("link", { name: "Enter your name." }).click();
    check("forms", "error links move focus to the field", await page.evaluate(() => document.activeElement?.getAttribute("name") === "parentName"));
    // A wrong phone number is flagged as soon as the reader leaves the field.
    await page.getByLabel("Phone number").fill("12");
    await page.getByLabel("Parent or guardian name").focus();
    check("forms", "a field is checked when the reader leaves it", (await page.getByLabel("Phone number").getAttribute("aria-invalid")) === "true");
    await context.close();
  });

  await scenario("forms", "without a destination the form says nothing was sent", async () => {
    const { context, page } = await open();
    let apiCalls = 0;
    page.on("request", (request) => request.url().includes("/api/enquiry") && (apiCalls += 1));
    await visit(page, "/admissions/enquiry");
    await page.evaluate(() => {
      window.__opened = [];
      window.open = (url) => (window.__opened.push(String(url)), null);
    });
    await fillEnquiry(page);
    await page.getByRole("button", { name: "Continue on WhatsApp" }).click();
    await page.getByText("Not sent yet").waitFor({ timeout: 5000 });
    const opened = await page.evaluate(() => window.__opened[0] ?? "");
    const text = decodeURIComponent(opened.split("?text=")[1] ?? "");
    check("forms", "without a destination the form says nothing was sent", apiCalls === 0 && (await page.getByText("has reached the school").count()) === 0);
    check("forms", "WhatsApp message carries the details", opened.startsWith("https://wa.me/919150097980?text=") && text.includes("Name: Test Parent") && text.includes("Grade: LKG"), opened.slice(0, 60));
    await context.close();
  });

  await scenario("forms", "a link from the class finder chooses the class on the form page", async () => {
    const { context, page, problems } = await open();
    await visit(page, "/admissions/enquiry?grade=UKG");
    check("forms", "a link from the class finder chooses the class on the form page", (await page.getByRole("radio", { name: "UKG", exact: true }).isChecked()) && problems.length === 0, problems.join("; "));
    await context.close();
  });

  await scenario("forms", "email contact needs an email address", async () => {
    const { context, page } = await open();
    await visit(page, "/admissions/enquiry");
    await fillEnquiry(page, { through: "details", contact: "Email" });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByText("Please check one detail.").waitFor({ timeout: 5000 });
    check("forms", "email contact needs an email address", (await page.locator("#enquiry-email").getAttribute("aria-invalid")) === "true");
    await context.close();
  });

  await scenario("forms", "visit day cannot be a Sunday or in the past", async () => {
    const { context, page } = await open();
    await visit(page, "/admissions/schedule-visit");
    await page.getByRole("radio", { name: "LKG", exact: true }).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByLabel("Day you would like to visit").waitFor();
    const sunday = new Date();
    sunday.setUTCDate(sunday.getUTCDate() + ((7 - sunday.getUTCDay()) % 7 || 7));
    await page.getByLabel("Day you would like to visit").fill(sunday.toISOString().slice(0, 10));
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    const sundayError = await page.locator("#enquiry-visitDate-error").textContent();
    await page.getByLabel("Day you would like to visit").fill("2020-01-06");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.waitForTimeout(200);
    const pastError = await page.locator("#enquiry-visitDate-error").textContent();
    check("forms", "visit day cannot be a Sunday or in the past", sundayError.includes("Sundays") && pastError.includes("later day"), `${sundayError} / ${pastError}`);
    await context.close();
  });
}

/* ------------------------------------------------------------------- pop-up */
/** Every link to the enquiry or visit page opens the form in place, so nobody is sent away from what they were reading. */
async function popup() {
  const dialogOpen = "dialog.enquiry-dialog[open]";
  const opener = (page) => page.locator("main").getByRole("link", { name: "Schedule a visit" }).first();

  await scenario("pop-up", "a visit link opens the form in place and Escape closes it", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const link = opener(page);
    check("pop-up", "links still point at the form pages without JavaScript", (await link.getAttribute("href")) === "/admissions/schedule-visit");
    await link.click();
    await page.locator(`${dialogOpen} .flow-title`).waitFor({ timeout: 5000 });
    const state = await page.evaluate(() => ({
      url: location.pathname,
      modal: document.querySelector("dialog.enquiry-dialog").matches(":modal"),
      locked: document.documentElement.style.overflow,
      title: document.querySelector("dialog.enquiry-dialog h2")?.textContent,
      focus: document.activeElement?.closest("dialog") !== null,
    }));
    check("pop-up", "the form opens on the same page, as a modal, with the page behind it locked", state.url === "/" && state.modal && state.locked === "hidden" && state.title === "Schedule a campus visit", JSON.stringify(state));
    check("pop-up", "focus moves into the pop-up", state.focus);
    check("pop-up", "the close button is in view", await page.locator(".enquiry-close").isVisible());
    await page.keyboard.press("Escape");
    await page.locator(dialogOpen).waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
    const closed = await page.evaluate(() => ({
      open: document.querySelector("dialog.enquiry-dialog")?.open ?? false,
      url: location.pathname,
      locked: document.documentElement.style.overflow,
      back: document.activeElement?.getAttribute("href"),
    }));
    check("pop-up", "Escape closes it, frees the page and returns focus to the link", !closed.open && closed.url === "/" && closed.locked === "" && closed.back === "/admissions/schedule-visit", JSON.stringify(closed));
    await context.close();
  });

  await scenario("pop-up", "the close button, the dimmed page and the Back button close it", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await opener(page).click();
    await page.locator(dialogOpen).waitFor();
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.waitForFunction(() => !document.querySelector("dialog.enquiry-dialog")?.open);
    check("pop-up", "the close button closes it", (await page.evaluate(() => location.pathname)) === "/");
    const entries = await page.evaluate(() => history.length);

    await opener(page).click();
    await page.locator(dialogOpen).waitFor();
    await page.mouse.click(8, 400);
    await page.waitForFunction(() => !document.querySelector("dialog.enquiry-dialog")?.open);
    check("pop-up", "pressing the dimmed page closes it", true);

    await opener(page).click();
    await page.locator(dialogOpen).waitFor();
    await page.goBack();
    await page.waitForFunction(() => !document.querySelector("dialog.enquiry-dialog")?.open);
    check("pop-up", "the browser Back button closes it and stays on the page", (await page.evaluate(() => location.pathname)) === "/");
    const after = await page.evaluate(() => history.length);
    check("pop-up", "opening and closing leaves no extra stops in the history", after <= entries + 1, `${entries} then ${after}`);
    await context.close();
  });

  await scenario("pop-up", "focus stays inside the pop-up", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await opener(page).click();
    await page.locator(dialogOpen).waitFor();
    let outside = 0;
    for (let i = 0; i < 45; i += 1) {
      await page.keyboard.press("Tab");
      // Past the last control the browser's own toolbar takes focus, which shows here as the page body.
      if (!(await page.evaluate(() => document.activeElement === document.body || document.activeElement?.closest("dialog.enquiry-dialog") !== null))) outside += 1;
    }
    check("pop-up", "Tab never leaves the open pop-up", outside === 0, `${outside} stops outside`);
    await context.close();
  });

  await scenario("pop-up", "switching between enquiry and visit keeps the answers", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await opener(page).click();
    await page.locator(dialogOpen).waitFor();
    await page.getByRole("radio", { name: "Grade 7", exact: true }).check();
    await page.getByRole("radio", { name: "Ask about admission" }).check();
    const title = await page.locator("dialog.enquiry-dialog h2").textContent();
    const kept = await page.getByRole("radio", { name: "Grade 7", exact: true }).isChecked();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    const steps = await page.locator(".flow-steps li").count();
    check("pop-up", "switching to an enquiry keeps the class and drops the visit-day step", title === "Admission enquiry" && kept && steps === 3, `${title} ${kept} ${steps}`);
    await context.close();
  });

  await scenario("pop-up", "a date of birth chooses the class", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await opener(page).click();
    await page.locator(dialogOpen).waitFor();
    const now = new Date();
    const start = now.getUTCMonth() >= 10 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
    await page.locator("#flow-birth").fill(`${start - 9}-03-15`);
    const note = await page.locator("#flow-birth-note").innerText();
    check("pop-up", "a date of birth chooses the class by the handbook's age rule", (await page.getByRole("radio", { name: "Grade 4", exact: true }).isChecked()) && note.includes("Grade 4"), note);
    await context.close();
  });

  await scenario("pop-up", "the class finder's link opens it with the class chosen", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const now = new Date();
    const start = now.getUTCMonth() >= 10 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
    await page.locator(".finder input[type=date]").fill(`${start - 3}-08-02`);
    await page.locator(".finder-answer a").click();
    await page.locator(dialogOpen).waitFor();
    check("pop-up", "the class finder's link opens it with Pre KG chosen", (await page.getByRole("radio", { name: "Pre KG", exact: true }).isChecked()) && (await page.evaluate(() => location.pathname)) === "/");
    await context.close();
  });

  await scenario("pop-up", "it says nothing was sent when the site has no destination", async () => {
    const { context, page } = await open();
    let apiCalls = 0;
    page.on("request", (request) => request.url().includes("/api/enquiry") && (apiCalls += 1));
    await visit(page, "/contact");
    await page.evaluate(() => {
      window.__opened = [];
      window.open = (url) => (window.__opened.push(String(url)), null);
    });
    await page.getByRole("link", { name: /Schedule a visit/i }).first().click();
    await page.locator(dialogOpen).waitFor();
    await fillEnquiry(page, { visit: true });
    await page.getByRole("button", { name: "Continue on WhatsApp" }).click();
    await page.getByText("Not sent yet").waitFor({ timeout: 5000 });
    const opened = await page.evaluate(() => window.__opened[0] ?? "");
    check("pop-up", "it hands over to WhatsApp and says nothing has been sent", apiCalls === 0 && opened.includes("Preferred+day") === false && decodeURIComponent(opened).includes("Preferred day:") && (await page.getByText("has reached the school").count()) === 0, opened.slice(0, 80));
    await context.close();
  });

  await scenario("pop-up", "it fits a phone and passes the accessibility checks", async () => {
    const { context, page } = await open({ viewport: { width: 360, height: 740 } });
    await visit(page, "/");
    await page.locator("main").getByRole("link", { name: "Schedule a visit" }).first().click();
    await page.locator(dialogOpen).waitFor();
    await page.waitForTimeout(300);
    const fit = await page.evaluate(() => {
      const box = document.querySelector("dialog.enquiry-dialog").getBoundingClientRect();
      const close = document.querySelector(".enquiry-close").getBoundingClientRect();
      return { left: box.left, right: box.right, bottom: box.bottom, width: innerWidth, height: innerHeight, closeVisible: close.top >= 0 && close.bottom <= innerHeight, overflow: document.querySelector(".enquiry-scroll").scrollWidth > document.querySelector(".enquiry-scroll").clientWidth };
    });
    check("pop-up", "on a 360 px phone it is a sheet that fits the screen", fit.left >= 0 && fit.right <= fit.width && fit.bottom <= fit.height + 1 && fit.closeVisible && !fit.overflow, JSON.stringify(fit));
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    check("pop-up", "no accessibility violations with the pop-up open (360px)", axe.violations.length === 0, axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`).join("; "));
    await context.close();

    const wide = await open();
    await visit(wide.page, "/");
    await wide.page.locator("main").getByRole("link", { name: "Schedule a visit" }).first().click();
    await wide.page.locator(dialogOpen).waitFor();
    await wide.page.getByRole("radio", { name: "Grade 4", exact: true }).check();
    await wide.page.getByRole("button", { name: "Continue", exact: true }).click();
    const axeWide = await new AxeBuilder({ page: wide.page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    check("pop-up", "no accessibility violations with the pop-up open (desktop)", axeWide.violations.length === 0, axeWide.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`).join("; "));
    await wide.context.close();
  });
}

/* ------------------------------------------------- keyboard, motion, no-JS */
async function interaction() {
  await scenario("keyboard", "mobile menu opens, closes with Escape and returns focus", async () => {
    const { context, page } = await open({ viewport: { width: 390, height: 844 } });
    await visit(page, "/");
    const button = page.getByRole("button", { name: "Menu", exact: true });
    await button.click();
    const opened = await page.evaluate(() => Boolean(document.querySelector("dialog.menu[open]")));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    const state = await page.evaluate(() => ({
      open: Boolean(document.querySelector("dialog.menu[open]")),
      focus: document.activeElement?.textContent?.trim(),
    }));
    check("keyboard", "mobile menu opens, closes with Escape and returns focus", opened && !state.open && state.focus === "Menu", JSON.stringify(state));
    await button.click();
    await page.locator("dialog.menu").getByRole("link", { name: "Campus", exact: true }).click();
    await page.waitForURL(`${base}/campus`);
    check("keyboard", "mobile menu closes after choosing a page", !(await page.evaluate(() => Boolean(document.querySelector("dialog.menu[open]")))));
    await context.close();
  });

  await scenario("keyboard", "first Tab reaches the skip link", async () => {
    const { context, page } = await open();
    await visit(page, "/about");
    await page.keyboard.press("Tab");
    check("keyboard", "first Tab reaches the skip link", await page.evaluate(() => document.activeElement?.textContent === "Skip to content"));
    await page.keyboard.press("Enter");
    check("keyboard", "skip link moves to the content", await page.evaluate(() => document.activeElement?.id === "main"));
    await context.close();
  });

  await scenario("keyboard", "gallery viewer works from the keyboard", async () => {
    const { context, page } = await open();
    await visit(page, "/gallery/sports");
    await page.locator('a[data-shot="0"]').focus();
    await page.keyboard.press("Enter");
    await page.locator("dialog.lightbox[open]").waitFor({ timeout: 5000 });
    const first = await page.locator("dialog.lightbox p.small").first().textContent();
    await page.keyboard.press("ArrowRight");
    const second = await page.locator("dialog.lightbox p.small").first().textContent();
    const size = await page.locator("dialog.lightbox img").evaluate(async (image) => {
      await image.decode().catch(() => {});
      return { width: image.clientWidth, height: image.clientHeight, view: innerHeight };
    });
    await page.keyboard.press("Escape");
    // Closing puts focus back on the photograph that opened the viewer; the dialog's close event
    // then moves it to the one last viewed. On a busy page that event can take a while to run.
    await page
      .waitForFunction(() => document.activeElement?.getAttribute("data-shot") === "1", null, { timeout: 2000 })
      .catch(() => {});
    const focus = await page.evaluate(() => document.activeElement?.getAttribute("data-shot"));
    check("keyboard", "gallery viewer works from the keyboard", first.includes("1 of") && second.includes("2 of"), `${first} / ${second}`);
    check("keyboard", "gallery photograph fits the screen", size.height > 200 && size.height < size.view, JSON.stringify(size));
    check("keyboard", "closing the viewer returns to the photograph", focus === "1", String(focus));
    await context.close();
  });

  await scenario("content", "the school year shows every month at once, each day dated", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const state = await page.evaluate(() => {
      const leaves = [...document.querySelectorAll(".year-leaf")];
      const days = [...document.querySelectorAll(".year-day")];
      const october = leaves.find((leaf) => leaf.querySelector(".leaf-month")?.textContent === "October");
      return {
        shown: leaves.filter((leaf) => leaf.getBoundingClientRect().height > 0).length,
        names: leaves.map((leaf) => leaf.querySelector(".leaf-month")?.textContent ?? "").join(" "),
        empty: leaves.filter((leaf) => !leaf.querySelector(".year-day")).length,
        undated: days.filter((day) => !day.querySelector(".day-chip")?.textContent?.trim()).length,
        unsaid: days.filter((day) => day.dataset.kind === "holiday" && !/holiday/i.test(day.textContent ?? "")).length,
        gandhi: [...(october?.querySelectorAll(".year-day") ?? [])]
          .filter((day) => day.textContent?.includes("Gandhi Jayanthi"))
          .map((day) => day.querySelector("time")?.getAttribute("datetime")),
        kinds: [...new Set(days.map((day) => day.dataset.kind))].sort().join(","),
        key: document.querySelectorAll(".year-key li").length,
        buttons: document.querySelectorAll(".year-board button").length,
      };
    });
    check(
      "content",
      "the school year shows every month at once, each day dated",
      state.shown === 10 &&
        state.names === "June July August September October November December January February March" &&
        state.empty === 0 &&
        state.undated === 0 &&
        state.unsaid === 0 &&
        state.gandhi.join() === "2025-10-02" &&
        state.kinds === "event,exam,holiday,meeting,school" &&
        state.key === 5 &&
        state.buttons === 0,
      JSON.stringify(state),
    );
    await context.close();
  });

  await scenario("content", "the calendar follows the school year and says so when the year now running is not published", async () => {
    // The rule that picks the calendar, on the days that matter: a school year runs 1 June to 31 May.
    const { pickCalendar, yearLabel } = await import("../src/content/year.ts");
    const years = [2025, 2026].map((startYear) => ({ startYear, pdf: "/x.pdf", notes: [], months: [] }));
    const pick = (list, day) => {
      const choice = pickCalendar(list, day);
      return `${yearLabel(choice.year.startYear)} ${choice.state}`;
    };
    const rule = [
      pick(years, "2026-05-31") === "2025–26 current",
      pick(years, "2026-06-01") === "2026–27 current",
      pick(years, "2027-05-31") === "2026–27 current",
      pick(years, "2027-06-01") === "2026–27 ended",
      pick(years.slice(0, 1), "2026-06-01") === "2025–26 ended",
      pick(years.slice(0, 1), "2025-05-31") === "2025–26 upcoming",
    ];
    // The page: the year in the sentence, the key and the PDF link agree, and the notice shows exactly when it should.
    const { context, page } = await open();
    await visit(page, "/");
    const shown = await page.evaluate(() => {
      const lead = document.querySelector("#year-title")?.closest(".head-split")?.querySelector(".lead")?.textContent ?? "";
      const link = [...document.querySelectorAll(".calendar-links a")].map((a) => a.textContent ?? "");
      return {
        label: /The (\d{4}–\d{2}) calendar/.exec(lead)?.[1] ?? "",
        published: lead.includes("as the school has published it"),
        notice: document.querySelector(".year-status")?.textContent ?? "",
        link,
        firstMonth: document.querySelector(".year-leaf .leaf-year")?.textContent ?? "",
      };
    });
    check(
      "content",
      "the calendar follows the school year and says so when the year now running is not published",
      rule.every(Boolean) &&
        shown.label !== "" &&
        shown.link[0]?.includes(shown.label) &&
        shown.firstMonth === shown.label.slice(0, 4) &&
        Boolean(shown.notice) === shown.published &&
        (!shown.published || shown.notice.includes(shown.label)),
      JSON.stringify({ rule, shown }),
    );
    await context.close();
  });

  await scenario("content", "the class finder lists every class and places a date of birth", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    // The finder works out the coming school year as the page does: from November, the year that starts next June.
    const [year, month] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" })
      .format(new Date())
      .split("-")
      .map(Number);
    const start = month >= 11 ? year + 1 : year;
    const finder = page.locator(".finder").first();
    const input = finder.getByLabel("Date of birth");
    await finder.scrollIntoViewIfNeeded();
    // The date field is switched on once the page has started up.
    await page.waitForFunction(() => document.querySelector(".finder input")?.disabled === false);
    const ladder = await finder.evaluate((element) => ({
      caption: element.querySelector(".ladder-caption")?.textContent ?? "",
      steps: [...element.querySelectorAll(".ladder li")].map((li) => li.textContent),
      years: [...element.querySelectorAll(".finder-years input")].map((i) => `${i.value}${i.checked ? "*" : ""}`),
    }));
    check(
      "content",
      "the class finder shows every class and the birth dates it takes",
      ladder.caption.includes(`June ${start}`) &&
        ladder.steps.length === 15 &&
        ladder.steps[0].startsWith("Pre KGAge 3") &&
        ladder.steps[0].includes(`Born from 1 June ${start - 4} to 31 May ${start - 3}`) &&
        ladder.steps[14].startsWith("Grade 12Age 17") &&
        ladder.steps[14].includes(`Born from 1 June ${start - 18} to 31 May ${start - 17}`) &&
        ladder.years.join() === `${start}*,${start + 1},${start + 2},${start + 3}`,
      JSON.stringify(ladder),
    );

    // A child born in August three years before the start is too young this time: Pre KG a year later,
    // and the finder moves on to that year.
    await input.fill(`${start - 3}-08-02`);
    const young = (await finder.locator(".finder-answer").innerText()).replace(/\s+/g, " ");
    const youngStep = await finder.locator(".ladder li[data-match] .step-class").allInnerTexts();
    const youngYear = await finder.locator(".finder-years input:checked").getAttribute("value");
    const youngLink = await finder.locator(".finder-answer a").getAttribute("href");
    check(
      "content",
      "a child too young to start is told when Pre KG begins",
      young.includes(`Pre KG from June ${start + 1}`) && youngStep.join() === "Pre KG" && youngYear === String(start + 1) && youngLink === "/admissions/enquiry?grade=Pre%20KG",
      `${young} | ${youngStep} | ${youngYear} | ${youngLink}`,
    );

    await finder.getByRole("radio", { name: String(start), exact: true }).check();
    await input.fill(`${start - 9}-03-15`);
    const grade = (await finder.locator(".finder-answer").innerText()).replace(/\s+/g, " ");
    const gradeStep = await finder.locator(".ladder li[data-match] .step-class").allInnerTexts();
    check(
      "content",
      "a date of birth is placed in its class",
      grade.includes(`Grade 4 from June ${start}`) && gradeStep.join() === "Grade 4" && (await finder.locator(".step-flag").count()) === 1,
      `${grade} | ${gradeStep}`,
    );

    // Choosing the next year by hand moves the same child up a class.
    await finder.getByRole("radio", { name: String(start + 1), exact: true }).check();
    const later = (await finder.locator(".finder-answer").innerText()).replace(/\s+/g, " ");
    check("content", "choosing a later year moves the child to the class for that year", later.includes(`Grade 5 from June ${start + 1}`), later);
    await context.close();
  });

  await scenario("keyboard", "parents' comments: every theme is marked, and one can be singled out", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await page.locator(".voices[data-enhanced]").waitFor();
    const before = await page.evaluate(() => ({
      focus: document.querySelector(".voices")?.getAttribute("data-focus") ?? null,
      lines: [...document.querySelectorAll(".voice-phrase")].every((p) => getComputedStyle(p).backgroundSize.startsWith("100%")),
      counts: [...document.querySelectorAll(".voice-key-count")].map((n) => n.textContent?.replace(" comments", "")),
    }));
    const key = page.locator(".voice-keys button").nth(1);
    await key.focus();
    await page.keyboard.press("Enter");
    const after = await page.evaluate(async () => {
      // Two frames, so the colour change has begun before it is read.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const voices = document.querySelector(".voices");
      const focus = voices?.getAttribute("data-focus");
      const yellow = (node) => node && getComputedStyle(node).color === "rgb(254, 194, 0)";
      const phrases = [...document.querySelectorAll(".voice-phrase")];
      const names = [...document.querySelectorAll(".voice[data-match] .voice-name")].map((n) => n.textContent?.replace(", parent", "") ?? "");
      const who = document.querySelector(".voice-who")?.textContent ?? "";
      return {
        focus,
        pressed: [...document.querySelectorAll(".voice-keys button")].map((b) => b.getAttribute("aria-pressed")),
        marked: phrases.filter((p) => p.dataset.theme === focus).every(yellow) && phrases.some((p) => p.dataset.theme === focus),
        others: phrases.filter((p) => p.dataset.theme !== focus).some(yellow),
        names,
        who,
      };
    });
    await page.keyboard.press("Enter");
    const cleared = await page.evaluate(() => document.querySelector(".voices")?.getAttribute("data-focus") ?? null);
    check(
      "keyboard",
      "parents' comments: every theme is marked, and one can be singled out",
      before.focus === null &&
        before.lines &&
        before.counts.every((count) => / of 4$/.test(count ?? "")) &&
        after.focus === "attention" &&
        after.pressed.join() === "false,true,false,false,false" &&
        after.marked &&
        !after.others &&
        after.names.length > 0 &&
        after.names.every((name) => after.who.includes(name)) &&
        cleared === null,
      JSON.stringify({ before, after, cleared }),
    );
    await context.close();
  });

  await scenario("keyboard", "the book in the opening works from the keyboard", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const stage = page.getByRole("button", { name: "Studies, Skills and Sports: photographs from the school" });
    const book = () =>
      page.evaluate(() => {
        const cube = document.querySelector(".cube");
        return { open: cube?.hasAttribute("data-open"), page: Number(getComputedStyle(cube).getPropertyValue("--book-page")) };
      });
    await stage.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const opened = await book();
    for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(150);
    const last = await book();
    const pressed = await stage.getAttribute("aria-pressed");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    const shut = await book();
    const photos = await page.locator(".book-page img").count();
    check(
      "keyboard",
      "the book in the opening works from the keyboard",
      opened.open && opened.page === 0 && last.open && last.page === 5 && pressed === "true" && !shut.open && shut.page === 0 && photos === 12,
      JSON.stringify({ opened, last, pressed, shut, photos }),
    );
    await context.close();
  });

  await scenario("motion", "reduced motion leaves nothing animating", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await page.evaluate(() => window.scrollTo(0, 1400));
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      running: document.getAnimations().filter((a) => Number(a.effect?.getTiming().duration) > 1).length,
      heading: getComputedStyle(document.querySelector("h1")).opacity,
    }));
    check("motion", "reduced motion leaves nothing animating", state.running === 0 && state.heading === "1", JSON.stringify(state));
    await context.close();
  });

  await scenario("no JavaScript", "content is present without JavaScript", async () => {
    const { context, page } = await open({ javaScriptEnabled: false, reducedMotion: "no-preference" });
    await page.goto(`${base}/`, { waitUntil: "load" });
    const strands = await page.locator(".strand .leaflet").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    const places = await page.locator(".place-panel").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    const months = await page.locator(".year-leaf").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    const classes = await page.locator(".ladder li").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    const comments = await page.locator(".voice").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    check(
      "no JavaScript",
      "content is present without JavaScript",
      (await page.locator("h1").isVisible()) && strands === 3 && places >= 3 && months === 10 && classes === 15 && comments === 4,
      `strands ${strands}, places ${places}, months ${months}, class steps ${classes}, comments ${comments}`,
    );
    await page.goto(`${base}/gallery/sports`, { waitUntil: "load" });
    check("no JavaScript", "gallery photographs are plain links", (await page.locator('a[data-shot="0"]').getAttribute("href"))?.startsWith("/media/"));
    await page.goto(`${base}/admissions/enquiry`, { waitUntil: "load" });
    check("no JavaScript", "form cannot submit and shows other ways to reach the school", (await page.getByRole("button", { name: "Continue", exact: true }).isDisabled()) && (await page.locator("body").innerText()).includes("91500 97980"));
    await context.close();
  });

  await scenario("privacy", "no third-party request on page load", async () => {
    const { context, page } = await open();
    const outside = new Set();
    page.on("request", (request) => {
      const host = new URL(request.url()).host;
      if (host && host !== new URL(base).host) outside.add(host);
    });
    for (const path of ["/", "/contact", "/campus", "/resources/mandatory-public-disclosure", "/admissions/enquiry"]) await visit(page, path);
    check("privacy", "no third-party request on page load", outside.size === 0, [...outside].join(", "));
    check("privacy", "no cookies are set", (await context.cookies()).length === 0);
    // The maps on the home and contact pages load once they are on the screen, not before.
    const maps = {};
    for (const path of ["/", "/contact"]) {
      await visit(page, path);
      const before = await page.locator(".map-frame iframe").count();
      await page.locator(".map-frame").scrollIntoViewIfNeeded();
      const frame = page.locator(".map-frame iframe");
      await frame.waitFor({ timeout: 5000 });
      maps[path] = {
        before,
        ...(await frame.evaluate((element) => ({
          titled: element.title.length > 20,
          google: element.src.startsWith("https://www.google.com/maps/embed"),
        }))),
      };
    }
    check(
      "privacy",
      "maps load only once they are on the screen",
      Object.values(maps).every((map) => map.before === 0 && map.titled && map.google),
      JSON.stringify(maps),
    );
    await context.close();
  });
}

/* ------------------------------------------------------------------ journeys */
async function journeys() {
  const header = (page) => page.locator("header").first();

  await scenario("journeys", "1. CBSE school search: home, academics, visit", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const title = await page.title();
    await header(page).getByRole("link", { name: "Academics", exact: true }).click();
    await page.waitForURL(`${base}/academics`);
    await header(page).getByRole("link", { name: /Schedule a visit/i }).click();
    await page.locator("dialog.enquiry-dialog[open] .flow-title").waitFor({ timeout: 5000 });
    const staysPut = page.url() === `${base}/academics`;
    check("journeys", "1. CBSE school search: home, academics, visit", title.includes("CBSE") && staysPut && (await page.getByRole("heading", { name: "Schedule a campus visit" }).isVisible()), `${title} ${page.url()}`);
    await context.close();
  });

  await scenario("journeys", "2. Parent of a young child: Early Years, enquiry", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await page.locator("main").getByRole("link", { name: /Early Years/ }).first().click();
    await page.waitForURL(`${base}/academics/early-years`);
    await page.locator("main").getByRole("link", { name: /enquir/i }).first().click();
    await page.locator("dialog.enquiry-dialog[open] .flow-title").waitFor({ timeout: 5000 });
    const options = await page.locator("dialog.enquiry-dialog").getByRole("radio").evaluateAll((nodes) => nodes.map((n) => n.value));
    check("journeys", "2. Parent of a young child: Early Years, enquiry", page.url() === `${base}/academics/early-years` && options.includes("Pre KG") && options.includes("LKG"), page.url());
    await context.close();
  });

  await scenario("journeys", "3. Parent of a Grade 10 student: senior streams", async () => {
    const { context, page } = await open();
    await visit(page, "/academics");
    await page.locator("main").getByRole("link", { name: /Senior Secondary/ }).first().click();
    await page.waitForURL(`${base}/academics/senior-secondary`);
    const text = await page.locator("#streams").innerText();
    check("journeys", "3. Parent of a Grade 10 student: senior streams", ["Science", "Commerce", "Humanities"].every((s) => text.includes(s)));
    await context.close();
  });

  await scenario("journeys", "4. Student: activities, then photographs", async () => {
    const { context, page } = await open();
    await visit(page, "/life-at-arise");
    await page.locator("main").getByRole("link", { name: /Clubs and skills/ }).first().click();
    await page.waitForURL(`${base}/life-at-arise/clubs-and-skills`);
    await page.locator("main").getByRole("link", { name: /clubs and expos/i }).click();
    await page.waitForURL(`${base}/gallery/clubs-and-skills`);
    await page.locator('a[data-shot="0"]').click();
    await page.locator("dialog.lightbox[open]").waitFor({ timeout: 5000 });
    check("journeys", "4. Student: activities, then photographs", true);
    await context.close();
  });

  await scenario("journeys", "5. Parent: disclosure documents", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await page.getByRole("link", { name: "Mandatory Public Disclosure" }).first().click();
    await page.waitForURL(`${base}/resources/mandatory-public-disclosure`);
    const href = await page.locator("#documents a.doc-link").first().getAttribute("href");
    const file = await fetch(new URL(href, base), { method: "HEAD" });
    const count = await page.locator("a.doc-link").count();
    check("journeys", "5. Parent: disclosure documents", file.ok && file.headers.get("content-type")?.includes("pdf") && count === 15, `${count} documents`);
    await context.close();
  });

  await scenario("journeys", "6. Visitor: address and contact", async () => {
    const { context, page } = await open({ viewport: { width: 390, height: 844 } });
    await visit(page, "/");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.locator("dialog.menu").getByRole("link", { name: "Contact", exact: true }).click();
    await page.waitForURL(`${base}/contact`);
    const main = page.locator("main");
    const ok =
      (await main.innerText()).includes("Perumal Malai Adivaram Road") &&
      (await main.locator('a[href="tel:+919150097980"]').count()) > 0 &&
      (await main.locator('a[href^="https://www.google.com/maps/dir/"]').count()) > 0;
    check("journeys", "6. Visitor: address and contact", ok);
    await context.close();
  });

  await scenario("journeys", "7. Current parent: login", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await page.getByRole("link", { name: "Parent login" }).first().click();
    await page.waitForURL(`${base}/resources#portals`);
    check("journeys", "7. Current parent: login", await page.locator("#portals").isVisible(), "explains how to get access: no portal address supplied yet");
    await context.close();
  });
}

if (deliveryOnly) {
  await delivery(process.env.CONFIGURED_URL ?? "http://localhost:3101");
} else {
  await pages();
  await server();
  await forms();
  await popup();
  await interaction();
  await journeys();
}
await browser.close();

const failed = results.filter((result) => !result.ok);
const groups = [...new Set(results.map((result) => result.group))];
const summary = groups.map((group) => {
  const own = results.filter((result) => result.group === group);
  return `${group}: ${own.filter((r) => r.ok).length}/${own.length}`;
});

await mkdir("test-output", { recursive: true });
await writeFile(
  deliveryOnly ? "test-output/delivery.json" : "test-output/report.json",
  JSON.stringify({ base, passed: results.length - failed.length, failed: failed.length, summary, results, notes }, null, 2),
);

console.log(summary.join("\n"));
console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
for (const result of failed) console.log(`FAIL [${result.group}] ${result.name}${result.detail ? `: ${result.detail}` : ""}`);
for (const note of notes) console.log(note);
process.exitCode = failed.length ? 1 : 0;
