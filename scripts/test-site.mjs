/**
 * Checks the built site in a real browser: pages, metadata, structured data, links,
 * redirects, accessibility, forms, keyboard use, reduced motion, no-JavaScript and the
 * visitor journeys the site was designed around.
 *
 *   npm run build && npm run start -- --port 3100      (in one terminal)
 *   npm run test:site                                  (in another)
 *
 * The admin panel and the delivery of enquiries have a test of their own, which builds its own
 * copy of the site: npm run test:admin.
 *
 * To finish sooner, run the parts side by side, each with its own report in test-output/:
 * npm run test:site -- --part=pages, --part=forms and --part=journeys (together, the whole run).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";
import AxeBuilder from "@axe-core/playwright";
import { launch } from "./browser.mjs";

const base = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const siteUrl = (process.env.SITE_URL ?? "https://arisesalem.com").replace(/\/$/, "");
const part = process.argv.find((argument) => argument.startsWith("--part="))?.slice(7) ?? "";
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

/**
 * Options for a visitor with an address of their own. The server limits how often one address
 * may send a form or try a password, so each test visitor gets a different one (from the ranges
 * kept for documentation) and a second run straight after the first is not turned away.
 */
let visitors = 0;
const visitorBlock = Math.floor(Math.random() * 250) + 1;
const visitor = () => ({ extraHTTPHeaders: { "x-forwarded-for": `198.51.${visitorBlock}.${(visitors += 1)}` } });

/** Pages describe what is there; they never tell the visitor to click, tap or scroll. */
const instructionWords =
  /\b(click(?:ing|ed|s)?|tap(?:ping|ped|s)?|scroll(?:ing|ed|s)?|swip(?:e|ing|ed|es)|hover(?:ing|ed|s)?|drag(?:ging|ged|s)?|explor(?:e|ing|ed|es)|(?:un)?fold(?:ing|ed|s)?|turn the page)\b/i;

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
  elapsed: 6000,
};

/** Today in India, as the site works it out, and the school year a family is choosing now. */
const todayInIndia = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const admissionStart = () => {
  const [year, month] = todayInIndia().split("-").map(Number);
  return month >= 11 ? year + 1 : year;
};
const inSeason = () => {
  const month = Number(todayInIndia().split("-")[1]);
  return month >= 11 || month <= 5;
};
/** The words of the banner: "Admissions Open 2027-28 · Pre-KG to Grade 12 · CBSE". */
const bannerText = (open = true) => {
  const start = admissionStart();
  return `Admissions ${open ? "Open " : ""}${start}-${String(start + 1).slice(2)} · Pre-KG to Grade 12 · CBSE`;
};
const thanks = "Thanks, we'll call you within 1 hour during school hours.";
const plain = (text) => (text ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

async function api(url, body, headers = {}) {
  const response = await fetch(`${url}/api/enquiry`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json().catch(() => null) };
}

/** Fills in the form's four boxes. Nothing is sent. */
async function fillEnquiry(page, { name = "Test Parent", phone = "98765 43210", grade = "LKG", email = "" } = {}) {
  await page.waitForFunction(() => document.querySelector("form.flow .send-way")?.disabled === false);
  await page.locator("#enquiry-grade").selectOption(grade);
  await page.locator("#enquiry-parentName").fill(name);
  await page.locator("#enquiry-phone").fill(phone);
  if (email) await page.locator("#enquiry-email").fill(email);
}

/** This copy has nowhere to deliver to, so WhatsApp is the one way to send. Its opening is only noted. */
const sendWhatsApp = async (page) => {
  await page.evaluate(() => {
    window.__opened = [];
    window.open = (url) => (window.__opened.push(String(url)), null);
  });
  await page.locator('button[data-way="whatsapp"]').click();
  await page.locator('[data-result="opened"]').waitFor({ timeout: 5000 });
  return page.evaluate(() => decodeURIComponent(window.__opened[0] ?? ""));
};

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

  // Six pages at a time, each in a browser window of its own. Most of a page's time is waiting for it.
  const queue = [...paths];
  const readPage = async (path) => {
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
    const instruction = data.words.match(instructionWords);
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
  };
  const reader = async () => {
    for (let path = queue.shift(); path; path = queue.shift()) await readPage(path);
  };
  await Promise.all(Array.from({ length: 6 }, reader));

  const missingMedia = [];
  const files = [...mediaFiles];
  const fetcher = async () => {
    for (let src = files.shift(); src; src = files.shift()) {
      const response = await fetch(base + src, { method: "HEAD" }).catch(() => null);
      if (!response?.ok) missingMedia.push(src);
    }
  };
  await Promise.all(Array.from({ length: 6 }, fetcher));
  check("images", `every photograph file exists (${mediaFiles.size} files)`, mediaFiles.size > 0 && missingMedia.length === 0, missingMedia.slice(0, 3).join(", "));

  for (const [id, entry] of axeViolations) {
    notes.push(`axe ${id}: ${entry.help} (${entry.pages.size} page(s), for example ${[...entry.pages][0]} at ${entry.example})`);
  }

  // Links
  const followLink = async ([href, from]) => {
    if (/^(tel:|mailto:|https:\/\/wa\.me)/.test(href)) return;
    if (/^https?:/.test(href)) {
      if (!href.startsWith("https://arisesalem.com/")) return;
      const response = await fetch(href, { method: "HEAD" }).catch(() => null);
      check("links", `${href} (held on the previous site)`, response?.ok, response ? String(response.status) : "unreachable");
      return;
    }
    const url = new URL(href, `${base}${from}`);
    const anchor = decodeURIComponent(url.hash.slice(1));
    if (ids.has(url.pathname)) {
      if (anchor) check("links", `${href} anchor exists`, ids.get(url.pathname).has(anchor), `used on ${from}`);
      return;
    }
    const response = await fetch(url, { method: "HEAD" });
    check("links", `${href} responds`, response.ok, `${response.status}, used on ${from}`);
  };
  const toFollow = [...links];
  const follower = async () => {
    for (let link = toFollow.shift(); link; link = toFollow.shift()) await followLink(link);
  };
  await Promise.all(Array.from({ length: 6 }, follower));
  check("links", "internal links were collected", links.size > 40, `${links.size}`);
  const toAdmin = [...links.keys()].filter((href) => href.startsWith("/admin"));
  check("links", "no public page links to the admin panel", toAdmin.length === 0, toAdmin.join(", "));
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
  await expect("refuses a grade the school does not have", await api(base, { ...validEnquiry, grade: "Grade 13" }, ip(8)), 422, "invalid");
  await expect("takes a parent who is not sure of the grade", await api(base, { ...validEnquiry, grade: "Not sure yet" }, ip(9)), 503, "not-configured");
  let last;
  for (let n = 0; n < 6; n += 1) last = await api(base, validEnquiry, ip(7));
  await expect("limits repeated requests", last, 429, "too-many");

  await scenario("Google Sheet", "the sheet's script saves a row and emails the school", async () => {
    const enquiry = { ...validEnquiry, kind: "visit", visitDate: "Any day", parentName: "=HYPERLINK(1)", phone: "+91 98765 43210", email: "a@b.test", secret: "s" };
    const set = { SECRET: "s", EMAIL_TO: "office@example.test" };
    const good = await sheet(set, enquiry);
    const [heads, row] = good.rows;
    check(
      "Google Sheet",
      "a request becomes one row, with no text read as a formula",
      good.saved && good.rows.length === 2 && heads.length === row.length && row[1] === "Campus visit" && row[4] === "'=HYPERLINK(1)" && row[5] === "'+91 98765 43210",
      JSON.stringify(good.rows),
    );
    check(
      "Google Sheet",
      "the school is emailed everything the parent filled in",
      good.mails.length === 1 && good.mails[0].to === "office@example.test" && good.mails[0].replyTo === "a@b.test" && ["Grade: LKG", "Phone: +91 98765 43210"].every((line) => good.mails[0].body.includes(line)),
      JSON.stringify(good.mails),
    );
    const others = [await sheet({ SECRET: "other" }, enquiry), await sheet({}, enquiry), await sheet(set, "not JSON")];
    check("Google Sheet", "a request without the secret is turned away", others.every((result) => !result.saved && result.rows.length === 0 && result.mails.length === 0));
    const quiet = await sheet(set, enquiry, true);
    check("Google Sheet", "an email that fails does not lose the row", quiet.saved && quiet.rows.length === 2);
  });
}

/** Runs docs/google-sheet.gs with stand-ins for Google's own services. It has not been near a real sheet here. */
async function sheet(settings, body, mailFails = false) {
  const rows = [];
  const mails = [];
  let tab = null;
  const services = {
    console: { error() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (name) => settings[name] ?? null }) },
    Utilities: { formatDate: () => "2027-01-04 10:15" },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: {
      flush() {},
      getActiveSpreadsheet: () => ({
        getSheetByName: () => tab,
        insertSheet: () => (tab = { appendRow: (row) => rows.push([...row]), setFrozenRows() {} }),
      }),
    },
    MailApp: {
      sendEmail: (mail) => {
        if (mailFails) throw new Error("over the day's limit");
        mails.push(mail);
      },
    },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (text) => ({ setMimeType: () => text }) },
  };
  vm.createContext(services);
  vm.runInContext(await readFile(new URL("../docs/google-sheet.gs", import.meta.url), "utf8"), services);
  const answer = services.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } });
  return { saved: JSON.parse(answer).saved, rows, mails };
}

/* --------------------------------------------------------------------- forms */
async function forms() {
  await scenario("forms", "each form is one page of four boxes", async () => {
    const seen = {};
    for (const [path, name] of [["/admissions/enquiry", "enquiry"], ["/admissions/schedule-visit", "visit"]]) {
      const { context, page } = await open();
      await visit(page, path);
      seen[name] = await page.evaluate(() => ({
        boxes: [...document.querySelectorAll("form.flow .field :is(input, select, textarea)")].map((n) => `${n.id}${n.required ? "*" : ""}`).join(),
        ways: [...document.querySelectorAll("form.flow button")].map((n) => n.dataset.way).join(),
        ticks: document.querySelectorAll("form.flow [type=checkbox], form.flow [type=radio]").length,
      }));
      await context.close();
    }
    const one = { boxes: "enquiry-grade*,enquiry-parentName*,enquiry-phone*,enquiry-email", ways: "whatsapp", ticks: 0 };
    check("forms", "each form is one page of four boxes", JSON.stringify(seen) === JSON.stringify({ enquiry: one, visit: one }), JSON.stringify(seen));
  });

  await scenario("forms", "empty submission explains each problem", async () => {
    const { context, page } = await open();
    await visit(page, "/admissions/enquiry");
    await page.waitForFunction(() => document.querySelector("form.flow .send-way")?.disabled === false);
    await page.locator('button[data-way="whatsapp"]').click();
    await page.locator('[aria-invalid="true"]').first().waitFor({ timeout: 5000 });
    const invalid = await page.evaluate(() => [...document.querySelectorAll('[aria-invalid="true"]')].map((n) => n.getAttribute("name")));
    check("forms", "empty submission explains each problem", invalid.join() === "grade,parentName,phone" && (await page.locator(".field .error").count()) === 3, invalid.join(", "));
    check("forms", "focus moves to the first box to put right", await page.evaluate(() => document.activeElement?.id === "enquiry-grade"));
    await page.locator("#enquiry-phone").fill("12");
    await page.locator("#enquiry-parentName").focus();
    check("forms", "a field is checked when the reader leaves it", (await page.locator("#enquiry-phone").getAttribute("aria-invalid")) === "true");
    await page.locator("#enquiry-phone").fill("98765 43210");
    check("forms", "a message goes as soon as its answer is right", (await page.locator("#enquiry-phone").getAttribute("aria-invalid")) === null);
    await context.close();
  });

  await scenario("forms", "email may be left empty, but not wrong", async () => {
    const { context, page } = await open();
    await visit(page, "/admissions/enquiry");
    await fillEnquiry(page, { email: "parent@" });
    await page.locator('button[data-way="whatsapp"]').click();
    await page.locator("#enquiry-email-error").waitFor({ timeout: 5000 });
    await page.locator("#enquiry-email").fill("");
    const text = await sendWhatsApp(page);
    check("forms", "email may be left empty, but not wrong", text.includes("Grade: LKG") && !text.includes("Email:"), text);
    await context.close();
  });

  await scenario("forms", "without a destination the form hands over to WhatsApp", async () => {
    const { context, page } = await open();
    let apiCalls = 0;
    page.on("request", (request) => request.url().includes("/api/enquiry") && (apiCalls += 1));
    await visit(page, "/admissions/enquiry");
    await fillEnquiry(page);
    const text = await sendWhatsApp(page);
    check("forms", "without a destination the form does not say it was sent", apiCalls === 0 && (await page.getByText("Thanks,").count()) === 0);
    check("forms", "WhatsApp message carries the details", text.startsWith("https://wa.me/919150097980?text=") && text.includes("Name: Test Parent") && text.includes("Grade: LKG") && !text.includes("Ref:"), text);
    await context.close();
  });

  await scenario("forms", "a link can name the grade", async () => {
    const { context, page, problems } = await open();
    await visit(page, "/admissions/enquiry?grade=UKG");
    check("forms", "a link can name the grade", (await page.locator("#enquiry-grade").inputValue()) === "UKG" && problems.length === 0, problems.join("; "));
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
    check("pop-up", "the form opens on the same page, as a modal, with the page behind it locked", state.url === "/" && state.modal && state.locked === "hidden" && state.title === "Schedule a visit", JSON.stringify(state));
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

  await scenario("pop-up", "opened from the keyboard, the link is framed again when it closes", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await opener(page).focus();
    await page.keyboard.press("Enter");
    await page.locator(`${dialogOpen} .flow-title`).waitFor({ timeout: 5000 });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.enquiry-dialog")?.open);
    const back = await page.evaluate(() => [document.activeElement?.getAttribute("href"), document.activeElement?.matches(":focus-visible"), getComputedStyle(document.activeElement).outlineStyle]);
    check("pop-up", "opened from the keyboard, the link is framed again when it closes", back.join() === "/admissions/schedule-visit,true,solid", back.join());
    await context.close();
  });

  await scenario("pop-up", "no box hides behind the buttons when moving with the Tab key", async () => {
    // A low window, so the form has to move beneath the buttons that stay at its lower edge
    const { context, page } = await open({ viewport: { width: 1100, height: 520 } });
    await visit(page, "/");
    await opener(page).click();
    await page.locator(`${dialogOpen} .flow-title`).waitFor();
    const hidden = [];
    const boxes = new Set();
    await page.locator("#enquiry-grade").waitFor();
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      const seen = await page.evaluate(() => {
        const box = document.activeElement;
        if (!box?.matches(".enquiry-scroll .input")) return null;
        const edge = (selector) => box.closest(".enquiry-card").querySelector(selector).getBoundingClientRect();
        const place = box.getBoundingClientRect();
        return { id: box.id, whole: place.top >= edge(".enquiry-scroll").top - 1 && place.bottom <= edge(".enquiry-scroll").bottom + 1 };
      });
      if (!seen) continue;
      boxes.add(seen.id);
      if (!seen.whole) hidden.push(seen.id);
    }
    check("pop-up", "no box hides behind the buttons when moving with the Tab key", boxes.size === 4 && hidden.length === 0, `${boxes.size} boxes, hidden: ${hidden.join()}`);
    await context.close();
  });

  await scenario("pop-up", "on a phone the box being filled in stays in view above the keyboard", async () => {
    const { context, page } = await open({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true });
    await visit(page, "/");
    await opener(page).tap();
    await page.locator(dialogOpen).waitFor();
    // The test browser has no keyboard of its own. A phone's covers the lower part of the screen and
    // pushes the page up, by less than it covers (150 of 330 is what Safari did) or by all of it.
    await page.evaluate(() => {
      const keyboard = 330;
      window.__pushed = 150;
      const report = { height: () => window.innerHeight - keyboard, offsetTop: () => window.__pushed, pageTop: () => window.scrollY + window.__pushed };
      for (const [name, get] of Object.entries(report)) Object.defineProperty(window.visualViewport, name, { configurable: true, get });
    });
    const lost = [];
    const behind = [];
    for (const [name, pushed] of [["parentName", 150], ["phone", 150], ["email", 150], ["email", 330], ["phone", 330], ["parentName", 330]]) {
      await page.evaluate((by) => void (window.__pushed = by), pushed);
      await page.locator(`#enquiry-${name}`).focus();
      await page.evaluate(() => window.visualViewport.dispatchEvent(new Event("resize")));
      await page.waitForTimeout(450);
      const place = await page.evaluate(() => {
        const field = document.activeElement.closest(".field").getBoundingClientRect();
        const view = window.visualViewport;
        return { whole: field.top >= view.offsetTop && field.bottom <= view.offsetTop + view.height, behind: getComputedStyle(document.querySelector("main")).visibility };
      });
      if (!place.whole) lost.push(`${name} (${pushed})`);
      behind.push(place.behind);
    }
    await page.evaluate(() => document.activeElement.blur());
    const after = await page.evaluate(() => [getComputedStyle(document.querySelector("main")).visibility, getComputedStyle(document.querySelector(".enquiry-dialog .send")).position]);
    check("pop-up", "on a phone the box being filled in stays in view above the keyboard", lost.length === 0, `out of view: ${lost.join()}`);
    check("pop-up", "the page steps aside only while a parent types", behind.every((v) => v === "hidden") && after[0] === "visible", `${behind.join()} then ${after[0]}`);
    check("pop-up", "on a phone the buttons follow the last box and cover none", after[1] === "static", after[1]);
    await context.close();

    // On its side the keyboard leaves about 67 px: less than a box with its label, enough for the box.
    const side = await open({ viewport: { width: 750, height: 292 }, hasTouch: true, isMobile: true });
    await visit(side.page, "/admissions");
    await side.page.locator(".adm-hero").getByRole("link", { name: "Schedule a visit" }).tap();
    await side.page.locator(dialogOpen).waitFor();
    await side.page.evaluate(() => {
      const report = { height: () => 67, offsetTop: () => 225, pageTop: () => window.scrollY + 225 };
      for (const [name, get] of Object.entries(report)) Object.defineProperty(window.visualViewport, name, { configurable: true, get });
    });
    const cut = [];
    for (const name of ["parentName", "phone", "email", "parentName"]) {
      await side.page.locator(`#enquiry-${name}`).focus();
      await side.page.evaluate(() => window.visualViewport.dispatchEvent(new Event("resize")));
      await side.page.waitForTimeout(450);
      const place = await side.page.evaluate(() => {
        const box = document.activeElement.getBoundingClientRect();
        return { whole: box.top >= 225 && box.bottom <= 292, top: Math.round(box.top - 225), bottom: Math.round(292 - box.bottom), behind: getComputedStyle(document.querySelector("main")).visibility };
      });
      if (!place.whole || place.behind !== "hidden") cut.push(`${name} ${JSON.stringify(place)}`);
    }
    check("pop-up", "on a phone held sideways the box itself is whole above the keyboard", cut.length === 0, cut.join("; "));
    await side.context.close();

    const tablet = await open({ viewport: { width: 744, height: 1050 }, hasTouch: true, isMobile: true });
    await visit(tablet.page, "/");
    await opener(tablet.page).tap();
    await tablet.page.locator(dialogOpen).waitFor();
    await tablet.page.locator("#enquiry-email").tap();
    const seen = await tablet.page.evaluate(() => [document.activeElement?.id, getComputedStyle(document.querySelector("main")).visibility].join());
    check("pop-up", "on a tablet the page stays in view behind the form", seen === "enquiry-email,visible", seen);
    await tablet.context.close();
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

  await scenario("pop-up", "a name and a number are never asked for twice", async () => {
    const { context, page } = await open();
    await visit(page, "/admissions");
    const door = (name) => page.locator(".adm-hero").getByRole("link", { name });
    const close = async () => {
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("dialog.enquiry-dialog")?.open);
    };
    const held = () =>
      page.evaluate(() => ({
        title: document.querySelector("dialog.enquiry-dialog h2")?.textContent,
        name: document.querySelector("#enquiry-parentName")?.value,
        phone: document.querySelector("#enquiry-phone")?.value,
        grade: document.querySelector("#enquiry-grade")?.value,
      }));
    await door("Send an enquiry").click();
    await page.locator(dialogOpen).waitFor();
    await fillEnquiry(page, { grade: "Grade 2" });
    await close();
    await door("Schedule a visit").click();
    await page.locator(dialogOpen).waitFor();
    const other = await held();
    await sendWhatsApp(page);
    await close();
    await door("Send an enquiry").click();
    await page.locator(dialogOpen).waitFor();
    await page.locator("#enquiry-parentName").waitFor({ timeout: 5000 });
    const afterwards = await held();
    const person = { name: "Test Parent", phone: "98765 43210", grade: "Grade 2" };
    check(
      "pop-up",
      "a name and a number are never asked for twice",
      JSON.stringify(other) === JSON.stringify({ title: "Schedule a visit", ...person }) && JSON.stringify(afterwards) === JSON.stringify({ title: "Send an enquiry", ...person }),
      JSON.stringify({ other, afterwards }),
    );
    await context.close();
  });

  await scenario("pop-up", "it says nothing was sent when the site has no destination", async () => {
    const { context, page } = await open();
    let apiCalls = 0;
    page.on("request", (request) => request.url().includes("/api/enquiry") && (apiCalls += 1));
    await visit(page, "/contact");
    await page.getByRole("link", { name: /Schedule a visit/i }).first().click();
    await page.locator(dialogOpen).waitFor();
    await fillEnquiry(page);
    const opened = await sendWhatsApp(page);
    check("pop-up", "it hands over to WhatsApp and says nothing has been sent", apiCalls === 0 && opened.includes("I would like to visit ARISE") && (await page.getByText("Thanks,").count()) === 0, opened.slice(0, 80));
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
    await fillEnquiry(wide.page);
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
    const start = await page.evaluate(() => [document.activeElement?.className, getComputedStyle(document.activeElement).outlineStyle].join());
    check("keyboard", "the menu itself takes focus, with nothing in it framed", start === "menu,none", start);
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
    await visit(page, "/school-day");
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
    await visit(page, "/school-day");
    const shown = await page.evaluate(() => {
      const lead = document.querySelector("#year-title")?.closest(".head-split")?.querySelector("p")?.textContent ?? "";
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

  await scenario("content", "the menu is the one parents know, on a yellow strip and a white bar", async () => {
    const { context, page } = await open();
    await visit(page, "/academics/primary");
    const menu = await page.evaluate(() => ({
      items: [...document.querySelectorAll("header .masthead-nav a")].map((a) => a.textContent.trim()).join("|"),
      now: document.querySelector("header .masthead-nav [aria-current]")?.textContent,
      strip: document.querySelector(".utility").innerText.replace(/\s+/g, " "),
      ground: getComputedStyle(document.querySelector(".utility")).backgroundColor,
      profiles: document.querySelectorAll(".utility-social a").length,
      row: new Set([...document.querySelectorAll("header .masthead-nav a")].map((a) => Math.round(a.getBoundingClientRect().top))).size,
    }));
    check(
      "content",
      "the menu is the one parents know, on a yellow strip and a white bar",
      menu.items === "Home|About Us|Pre KG - KG2|Grade 1 - 5|Grade 6 - 10|Grade 11 - 12|Public Disclosure|Contact" &&
        menu.now === "Grade 1 - 5" &&
        ["CBSE Affiliation No: 1931587", "Blog", "School calendar", "Gallery"].every((words) => menu.strip.includes(words)) && !/log ?in/i.test(menu.strip) &&
        menu.ground === "rgb(254, 194, 0)" &&
        menu.profiles === 4 &&
        menu.row === 1,
      JSON.stringify(menu),
    );
    await context.close();
  });

  await scenario("content", "parents' comments are all on show", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const voices = await page.evaluate(() => ({
      shown: [...document.querySelectorAll(".voice")].filter((n) => n.getBoundingClientRect().height > 0).length,
      marked: [...document.querySelectorAll(".voice-phrase")].every((p) => getComputedStyle(p).backgroundSize.startsWith("100%")),
    }));
    check("content", "parents' comments are all on show", voices.shown === 4 && voices.marked, JSON.stringify(voices));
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
    const places = await page.locator(".place").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    const comments = await page.locator(".voice").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    check(
      "no JavaScript",
      "content is present without JavaScript",
      (await page.locator("h1").isVisible()) && strands === 3 && places === 5 && comments === 4,
      `strands ${strands}, places ${places}, comments ${comments}`,
    );
    await page.goto(`${base}/school-day`, { waitUntil: "load" });
    const months = await page.locator(".year-leaf").evaluateAll((nodes) => nodes.filter((n) => n.getBoundingClientRect().height > 0).length);
    check("no JavaScript", "the calendar shows every month without JavaScript", months === 10, `${months}`);
    await page.goto(`${base}/gallery/sports`, { waitUntil: "load" });
    check("no JavaScript", "gallery photographs are plain links", (await page.locator('a[data-shot="0"]').getAttribute("href"))?.startsWith("/media/"));
    await page.goto(`${base}/admissions/enquiry`, { waitUntil: "load" });
    check("no JavaScript", "form cannot submit and shows other ways to reach the school", (await page.locator('button[data-way="whatsapp"]').isDisabled()) && (await page.locator("body").innerText()).includes("91500 97980"));
    await page.goto(`${base}/admissions`, { waitUntil: "load" });
    const opening = await page.evaluate(() => {
      const seen = (selector) => {
        const node = document.querySelector(selector);
        if (!node) return false;
        const box = node.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && getComputedStyle(node).opacity === "1" && getComputedStyle(node).visibility === "visible";
      };
      return {
        heading: seen(".adm-hero h1"),
        doors: [...document.querySelectorAll(".adm-hero .door")].map((a) => a.getAttribute("href")).join(),
        whatsapp: document.querySelector(".reach-doors [data-way=whatsapp] a")?.getAttribute("href")?.startsWith("https://wa.me/919150097980?text=") && seen(".reach-doors [data-way=whatsapp] a"),
      };
    });
    check(
      "no JavaScript",
      "the Admissions page still opens with its banner, both forms and the WhatsApp link",
      opening.heading && opening.whatsapp && opening.doors === "/admissions/enquiry,/admissions/schedule-visit",
      JSON.stringify(opening),
    );
    await context.close();
  });

  await scenario("privacy", "no third-party request on page load", async () => {
    // One visitor with several pages open at once.
    const { context } = await open();
    const outside = new Set();
    const listen = (page) =>
      page.on("request", (request) => {
        const host = new URL(request.url()).host;
        if (host && host !== new URL(base).host) outside.add(host);
      });
    await Promise.all(
      ["/", "/campus", "/resources/mandatory-public-disclosure", "/admissions", "/admissions/enquiry"].map(async (path) => {
        const page = await context.newPage();
        listen(page);
        await visit(page, path);
      }),
    );
    check("privacy", "no third-party request on page load", outside.size === 0, [...outside].join(", "));
    check("privacy", "no cookies are set", (await context.cookies()).length === 0);
    // The maps on the home and contact pages load once they are on the screen, not before.
    const maps = {};
    const lookAtMap = async (path) => {
      const page = await context.newPage();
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
    };
    await Promise.all(["/", "/contact"].map(lookAtMap));
    check(
      "privacy",
      "maps load only once they are on the screen",
      maps["/"].before === 0 && Object.values(maps).every((map) => map.titled && map.google),
      JSON.stringify(maps),
    );
    await context.close();
  });
}

/* ------------------------------------------- admissions page and the campaign */
/**
 * The Admissions page is where advertisements lead. These checks hold whatever the school has
 * set in the admin panel; the dated parts themselves are checked in the configured run (adminPanel).
 */
async function admissions() {
  await scenario("campaign rules", "what is stored is cleaned, dates must still be to come, and nothing outlives its day", async () => {
    const c = await import("../src/lib/campaign.ts");
    const today = "2027-01-10";
    const stored = c.readCampaign({
      notice: "Assessment every Saturday \u2014 10 am",
      lastDate: "2027-01-31",
      seats: {
        LKG: { state: "few", left: 6 },
        "Grade 4": { left: "12" },
        "Grade 9": { left: 0 },
        "Grade 2": { state: "soon", left: -3 },
        Nursery: { state: "open" },
      },
      seatsOn: "2027-01-08",
      offer: { title: "Registration fee waived", until: "2027-01-20" },
      openDay: { date: "2027-01-16", time: "10 am to 1 pm" },
      somethingElse: "dropped",
    });
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    check(
      "campaign rules",
      "what is stored is cleaned before it is used",
      stored.notice === "Assessment every Saturday, 10 am" &&
        same(stored.seats.LKG, { state: "few", left: 6 }) &&
        same(stored.seats["Grade 4"], { state: "open", left: 12 }) &&
        same(stored.seats["Grade 9"], { state: "full", left: 0 }) &&
        same(stored.seats["Grade 2"], { state: "", left: null }) &&
        !("Nursery" in stored.seats) &&
        !("somethingElse" in stored) &&
        stored.open === true &&
        stored.lastDateLabel === "Last date to apply" &&
        c.readCampaign({ lastDate: "2027-02-30" }).lastDate === "" &&
        same(c.readCampaign(null), c.emptyCampaign()) &&
        same(c.readCampaign("not a campaign"), c.emptyCampaign()),
      JSON.stringify(stored).slice(0, 300),
    );

    const errorsOf = (change, day = today) => Object.keys(c.checkCampaign(c.readCampaign({ ...stored, ...change }), day)).join();
    const refused = {
      valid: errorsOf({}),
      lastDayItself: errorsOf({}, "2027-01-31"),
      passed: errorsOf({ lastDate: "2027-01-09" }),
      tooFar: errorsOf({ lastDate: "2028-03-01" }),
      fullWithSeats: errorsOf({ seats: { "Grade 12": { state: "full", left: 4 } } }),
      openWithNone: errorsOf({ seats: { "Grade 12": { state: "open", left: 0 } } }),
      offerWithoutTitle: errorsOf({ offer: { detail: "For new families.", until: "2027-01-20" } }),
      offerPassed: errorsOf({ offer: { title: "Registration fee waived", until: "2027-01-09" } }),
      openDayWithoutDay: errorsOf({ openDay: { title: "Open day", time: "10 am" } }),
      openDayPassed: errorsOf({ openDay: { date: "2027-01-09" } }),
    };
    check(
      "campaign rules",
      "a date that has passed, or seats that contradict themselves, cannot be saved",
      same(refused, {
        valid: "",
        lastDayItself: "offerUntil,openDayDate",
        passed: "lastDate",
        tooFar: "lastDate",
        fullWithSeats: "seats-14",
        openWithNone: "seats-14",
        offerWithoutTitle: "offerTitle",
        offerPassed: "offerUntil",
        openDayWithoutDay: "openDayDate",
        openDayPassed: "openDayDate",
      }),
      JSON.stringify(refused),
    );

    const shownOn = (day, campaign = stored) => {
      const view = c.campaignView(campaign, day);
      return [view.deadline && "deadline", view.seats && `seats:${view.seats.classes.map((line) => line.name).join("+")}`, view.offer && "offer", view.openDay && "openDay", view.notice && "notice"]
        .filter(Boolean)
        .join();
    };
    const shown = {
      today: shownOn(today),
      openDayItself: shownOn("2027-01-16"),
      afterOpenDay: shownOn("2027-01-17"),
      afterOffer: shownOn("2027-01-21"),
      lastDay: shownOn("2027-01-31"),
      dayAfter: shownOn("2027-02-01"),
      seatsAtThirtyDays: shownOn("2027-02-07"),
      seatsAfterThirtyDays: shownOn("2027-02-08"),
      seatsNeverCounted: shownOn(today, { ...stored, seatsOn: "" }),
      closed: shownOn(today, { ...stored, open: false }),
      offerWithNoEnd: shownOn("2027-03-01", c.readCampaign({ offer: { title: "Sibling concession" } })),
      nothingSet: shownOn(today, c.emptyCampaign()),
    };
    check(
      "campaign rules",
      "each dated part comes off the page the day after its day, and seats after thirty days without a count",
      same(shown, {
        today: "deadline,seats:LKG+Grade 4+Grade 9,offer,openDay,notice",
        openDayItself: "deadline,seats:LKG+Grade 4+Grade 9,offer,openDay,notice",
        afterOpenDay: "deadline,seats:LKG+Grade 4+Grade 9,offer,notice",
        afterOffer: "deadline,seats:LKG+Grade 4+Grade 9,notice",
        lastDay: "deadline,seats:LKG+Grade 4+Grade 9,notice",
        dayAfter: "seats:LKG+Grade 4+Grade 9,notice",
        seatsAtThirtyDays: "seats:LKG+Grade 4+Grade 9,notice",
        seatsAfterThirtyDays: "notice",
        seatsNeverCounted: "deadline,offer,openDay,notice",
        closed: "",
        offerWithNoEnd: "offer",
        nothingSet: "",
      }),
      JSON.stringify(shown),
    );

    const words = [
      c.daysLeftText(37),
      c.daysLeftText(1),
      c.daysLeftText(0),
      c.seatText({ state: "open", left: 18 }),
      c.seatText({ state: "few", left: 1 }),
      c.seatText({ state: "few", left: null }),
      c.seatText({ state: "waitlist", left: null }),
      c.seatText({ state: "full", left: 0 }),
      c.longDay("2027-01-30"),
    ];
    check(
      "campaign rules",
      "days and seats are said in plain words",
      same(words, ["37 days left", "Tomorrow is the last day", "Today is the last day", "18 seats left", "1 seat left", "Few seats left", "Waiting list", "Full", "Saturday, 30 January 2027"]),
      JSON.stringify(words),
    );

    // The example values a preview copy shows must themselves pass the rules, whatever day it is.
    const samples = ["2026-12-25", "2026-12-26", "2027-02-27", "2027-05-31"].map((day) => Object.keys(c.checkCampaign(c.sampleCampaign(day), day)).length);
    check("campaign rules", "the example values for a preview copy pass the same rules", samples.every((count) => count === 0), samples.join());
  });

  await scenario("admissions", "the page opens with the banner, the figures and the two forms", async () => {
    const { context, page, problems } = await open();
    await visit(page, "/admissions");
    const start = admissionStart();
    const opening = await page.evaluate(() => {
      const hero = document.querySelector(".adm-hero");
      const inner = hero.querySelector(".adm-hero-body");
      const style = getComputedStyle(inner);
      const room = inner.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return {
        heading: hero.querySelector("h1").innerText,
        banner: getComputedStyle(hero.querySelector(".adm-banner")).backgroundColor,
        stats: [...hero.querySelectorAll(".stat")].map((n) => n.innerText.replace(/\s+/g, " ")).join("|"),
        doors: [...hero.querySelectorAll(".door")].map((a) => {
          const box = a.getBoundingClientRect();
          return { text: a.innerText.trim(), href: a.getAttribute("href"), full: Math.abs(box.width - room) < 1, top: Math.round(box.top) };
        }),
        whatsapp: hero.querySelector(".reach-doors [data-way=whatsapp] a").getAttribute("href"),
        phone: hero.querySelector('a[href^="tel:"]')?.getAttribute("href") ?? "",
        sample: document.querySelectorAll(".adm-sample").length,
      };
    });
    const [enquire, visitDoor] = opening.doors;
    check("admissions", "the banner says what is open, for whom and on which board", plain(opening.heading) === bannerText() && opening.banner === "rgb(254, 194, 0)", plain(opening.heading));
    check("admissions", "the school's two figures are right under it", opening.stats === "100% Class 10 results|15+ Sports with trainers", opening.stats);
    check(
      "admissions",
      "the two forms are full width, one under the other",
      opening.doors.length === 2 && enquire.text === "Send an enquiry" && enquire.href === "/admissions/enquiry" && visitDoor.text === "Schedule a visit" && visitDoor.href === "/admissions/schedule-visit" && enquire.full && visitDoor.full && visitDoor.top > enquire.top,
      JSON.stringify(opening.doors),
    );
    check(
      "admissions",
      "WhatsApp and the phone number are beside them",
      decodeURIComponent(opening.whatsapp.split("?text=")[1] ?? "") === `Hello, I would like to know about admission to ARISE for ${start}-${String(start + 1).slice(2)}.` && opening.phone === "tel:+919150097980" && problems.length === 0,
      `${opening.whatsapp} ${problems.join("; ")}`,
    );
    check("admissions", "example values never show on a copy that is not a preview", opening.sample === 0);

    const rest = await page.evaluate(() => ({
      steps: [...document.querySelectorAll(".path-step")].map((li) => li.querySelector("h3").textContent + (li.querySelector("p") ? " +text" : "")).join("|"),
      text: document.querySelector("main").innerText,
    }));
    check(
      "admissions",
      "how admission works is five headings and nothing more",
      rest.steps === "Enquire|We will call you|Book your appointment for a campus visit|Understand the vision of ARISE|Registration",
      rest.steps,
    );
    const removed = rest.text.match(/which class would|documents to bring|date of birth|\bfees?\b|birth certificate/i);
    check("admissions", "the class finder, the documents and the fees are gone", !removed, removed?.[0] ?? "");
    await context.close();
  });

  await scenario("content", "on a tablet the opening and the admissions banner share the first screen", async () => {
    const { context, page } = await open({ viewport: { width: 744, height: 1050 }, hasTouch: true, isMobile: true });
    await visit(page, "/");
    const wrong = [];
    for (const [width, height] of [[744, 1050], [768, 954], [820, 1110], [834, 1124], [1023, 1290]]) {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate(() => {
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        const actions = [...document.querySelectorAll(".hero .actions a")].map((a) => Math.round(a.getBoundingClientRect().top));
        return { beside: box(".hero .cube").left >= box(".hero-copy").right - 1, row: new Set(actions).size === 1, figures: [...document.querySelectorAll(".home-admissions .stat-label")].slice(0, 1).every((n) => n.getBoundingClientRect().bottom <= box(".dock").top) };
      });
      if (!seen.beside || !seen.row || !seen.figures) wrong.push(`${width}: ${JSON.stringify(seen)}`);
    }
    check("content", "on a tablet the opening and the admissions banner share the first screen", wrong.length === 0, wrong.join("; "));
    await context.close();
  });

  await scenario("admissions", "the banner's first line has room to spare on every phone", async () => {
    // Safari sets these letters slightly wider than this browser, so a line that only just fits here would break there.
    const { context, page } = await open({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    await visit(page, "/admissions");
    const tight = [];
    for (const width of [320, 344, 360, 375, 390, 402, 412, 430, 440]) {
      await page.setViewportSize({ width, height: 780 });
      const line = await page.locator(".adm-banner-main").evaluate((n) => {
        const style = getComputedStyle(n.parentElement);
        const words = document.createRange();
        words.selectNodeContents(n);
        return { lines: new Set([...words.getClientRects()].map((r) => Math.round(r.top))).size, used: words.getBoundingClientRect().width / (n.parentElement.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) };
      });
      if (line.lines !== 1 || line.used > 0.98) tight.push(`${width}: ${line.lines} lines, ${Math.round(line.used * 100)}%`);
    }
    check("admissions", "the banner's first line has room to spare on every phone", tight.length === 0, tight.join("; "));
    const scheme = await page.evaluate(() => [document.querySelector('meta[name="color-scheme"]')?.content, getComputedStyle(document.documentElement).colorScheme].join());
    check("admissions", "no phone may darken the school's colours by itself", scheme.split(",").every((v) => v.includes("only") && v.includes("light")), scheme);
    await context.close();
  });

  await scenario("admissions", "on a phone the figures and both forms are on the first screen", async () => {
    const { context, page } = await open({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    await visit(page, "/admissions");
    const first = await page.evaluate(() => ({
      doors: [...document.querySelectorAll(".adm-hero .door")].map((a) => Math.round(a.getBoundingClientRect().bottom)),
      dock: Math.round(document.querySelector("nav.dock").getBoundingClientRect().top),
    }));
    check("admissions", "on a phone the figures and both forms are on the first screen", first.doors.every((bottom) => bottom <= first.dock), JSON.stringify(first));
    await context.close();
  });

  await scenario("admissions", "an advertisement's name travels with the parent's message, and only then", async () => {
    const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
    const messageOf = (page, selector) =>
      page.evaluate((s) => decodeURIComponent(document.querySelector(s)?.href.split("?text=")[1] ?? ""), selector);
    const fromAd = await open(phone);
    await visit(fromAd.page, "/admissions?utm_source=google&utm_medium=cpc&utm_campaign=lkg-january&utm_content=<b>video</b>");
    await fromAd.page.waitForFunction(() => decodeURIComponent(document.querySelector(".reach-doors [data-way=whatsapp] a")?.href ?? "").includes("Ref:"), null, { timeout: 5000 }).catch(() => {});
    const opening = await messageOf(fromAd.page, ".reach-doors [data-way=whatsapp] a");
    // A parent who fills in the form sees the advertisement's name among what will be sent.
    await fromAd.page.locator(".adm-hero .door").first().click();
    await fromAd.page.locator("dialog.enquiry-dialog[open] .flow-title").waitFor();
    await fillEnquiry(fromAd.page);
    const sent = await sendWhatsApp(fromAd.page);
    const named = sent.split("Ref: ")[1] ?? "";
    // The same visit, another page: the bar at the foot of a phone carries it too.
    await visit(fromAd.page, "/academics");
    await fromAd.page.waitForFunction(() => decodeURIComponent(document.querySelector("nav.dock a")?.href ?? "").includes("Ref:"), null, { timeout: 5000 }).catch(() => {});
    const dock = await messageOf(fromAd.page, "nav.dock a");
    const stored = await fromAd.context.cookies();
    await fromAd.context.close();

    const direct = await open(phone);
    await visit(direct.page, "/admissions");
    await direct.page.waitForTimeout(300);
    const plainVisit = await messageOf(direct.page, ".reach-doors [data-way=whatsapp] a");
    await direct.context.close();

    const ref = "Ref: google / cpc / lkg-january / b video /b";
    check(
      "admissions",
      "an advertisement's name travels with the parent's message, and only then",
      opening.endsWith(`\n\n${ref}`) && dock.endsWith(`\n\n${ref}`) && !plainVisit.includes("Ref:") && `Ref: ${named.trim()}` === ref && stored.length === 0,
      JSON.stringify({ opening, named, dock, plainVisit, cookies: stored.length }),
    );
  });

  await scenario("admissions", "a phone keeps WhatsApp, the enquiry form and the phone number within reach", async () => {
    const { context, page } = await open({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    await visit(page, "/academics");
    const dock = await page.evaluate(() => {
      const nav = document.querySelector("nav.dock");
      const box = nav.getBoundingClientRect();
      return {
        fixed: getComputedStyle(nav).position === "fixed" && Math.round(box.bottom) <= innerHeight && box.width === innerWidth,
        items: [...nav.querySelectorAll("a")].map((a) => ({
          text: a.innerText.replace("(opens in a new tab)", "").trim(),
          href: a.getAttribute("href"),
          height: Math.round(a.getBoundingClientRect().height),
        })),
        // The page leaves room for the bar, so the end of the footer can be read above it.
        clear: parseFloat(getComputedStyle(document.body).paddingBottom) >= box.height - 1,
      };
    });
    const [whatsapp, enquire, call] = dock.items;
    check(
      "admissions",
      "a phone keeps WhatsApp, the enquiry form and the phone number within reach",
      dock.fixed &&
        dock.items.length === 3 &&
        whatsapp.text.startsWith("WhatsApp") &&
        whatsapp.href.startsWith("https://wa.me/919150097980?text=") &&
        enquire.text === "Enquire" &&
        enquire.href === "/admissions/enquiry" &&
        call.text === "Call" &&
        call.href === "tel:+919150097980" &&
        dock.items.every((item) => item.height >= 48) &&
        dock.clear,
      JSON.stringify(dock),
    );
    await page.locator("nav.dock").getByRole("link", { name: "Enquire" }).click();
    await page.locator("dialog.enquiry-dialog[open] .flow-title").waitFor({ timeout: 5000 });
    check("admissions", "the bar's enquiry link opens the form where the parent is", page.url() === `${base}/academics`, page.url());
    await context.close();

    const wide = await open();
    await visit(wide.page, "/academics");
    const block = await wide.page.locator("nav.dock").boundingBox();
    check("admissions", "on a computer WhatsApp stays at the bottom left", block && block.x < 40 && block.y > 600 && block.width < 500, JSON.stringify(block));
    await wide.context.close();
  });

  await scenario("admin", "the admin panel is closed to the public and kept out of search", async () => {
    const response = await fetch(`${base}/admin`);
    const html = await response.text();
    const robots = await (await fetch(`${base}/robots.txt`)).text();
    const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
    check(
      "admin",
      "without signing in, the admin page shows no part of the panel and sets no cookie",
      response.status === 200 && !html.includes("Save and publish") && !html.includes("Seats by class") && !response.headers.get("set-cookie"),
      String(response.status),
    );
    check(
      "admin",
      "the admin page is kept out of search engines and out of every stored copy",
      /noindex/.test(response.headers.get("x-robots-tag") ?? "") &&
        /no-store/.test(response.headers.get("cache-control") ?? "") &&
        /<meta name="robots" content="noindex/.test(html) &&
        /Disallow: \/admin/.test(robots) &&
        !sitemap.includes("/admin"),
      `${response.headers.get("x-robots-tag")} | ${response.headers.get("cache-control")}`,
    );
  });
}

/* ------------------------------------------------------------------ journeys */
async function journeys() {
  const header = (page) => page.locator("header").first();

  await scenario("journeys", "1. CBSE school search: home, a stage, admissions, visit", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    const title = await page.title();
    await header(page).getByRole("link", { name: "Grade 1 - 5", exact: true }).click();
    await page.waitForURL(`${base}/academics/primary`);
    await header(page).getByRole("link", { name: "Admissions", exact: true }).click();
    await page.waitForURL(`${base}/admissions`);
    await page.locator("main").getByRole("link", { name: "Schedule a visit" }).first().click();
    await page.locator("dialog.enquiry-dialog[open] .flow-title").waitFor({ timeout: 5000 });
    const staysPut = page.url() === `${base}/admissions`;
    check("journeys", "1. CBSE school search: home, a stage, admissions, visit", title.includes("CBSE") && staysPut && (await page.getByRole("heading", { name: "Schedule a visit" }).isVisible()), `${title} ${page.url()}`);
    await context.close();
  });

  await scenario("journeys", "2. Parent of a young child: Early Years, enquiry", async () => {
    const { context, page } = await open();
    await visit(page, "/");
    await page.locator("main").getByRole("link", { name: /Early Years/ }).first().click();
    await page.waitForURL(`${base}/academics/early-years`);
    await page.locator("main").getByRole("link", { name: /enquir/i }).first().click();
    await page.locator("dialog.enquiry-dialog[open] .flow-title").waitFor({ timeout: 5000 });
    const options = await page.locator("dialog.enquiry-dialog").locator("#enquiry-grade option").evaluateAll((nodes) => nodes.map((n) => n.value));
    check("journeys", "2. Parent of a young child: Early Years, enquiry", page.url() === `${base}/academics/early-years` && options.includes("Pre KG") && options.includes("LKG"), page.url());
    await context.close();
  });

  await scenario("journeys", "3. Parent of a Grade 10 student: senior streams", async () => {
    const { context, page } = await open();
    await visit(page, "/academics");
    await page.locator('main a[href="/academics/senior-secondary"]').first().click();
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
    await header(page).getByRole("link", { name: "Public Disclosure", exact: true }).click();
    await page.waitForURL(`${base}/resources/mandatory-public-disclosure`);
    const href = await page.locator("#documents a.paper").first().getAttribute("href");
    const file = await fetch(new URL(href, base), { method: "HEAD" });
    const count = await page.locator("a.paper").count();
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

}

const parts = { pages: [pages, server], forms: [forms, popup, admissions], journeys: [interaction, journeys] };
if (part && !parts[part]) throw new Error(`--part is one of ${Object.keys(parts).join(", ")}`);
for (const run of part ? parts[part] : Object.values(parts).flat()) await run();
await browser.close();

const failed = results.filter((result) => !result.ok);
const groups = [...new Set(results.map((result) => result.group))];
const summary = groups.map((group) => {
  const own = results.filter((result) => result.group === group);
  return `${group}: ${own.filter((r) => r.ok).length}/${own.length}`;
});

await mkdir("test-output", { recursive: true });
await writeFile(
  `test-output/${part ? `report-${part}` : "report"}.json`,
  JSON.stringify({ base, passed: results.length - failed.length, failed: failed.length, summary, results, notes }, null, 2),
);

console.log(summary.join("\n"));
console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
for (const result of failed) console.log(`FAIL [${result.group}] ${result.name}${result.detail ? `: ${result.detail}` : ""}`);
for (const note of notes) console.log(note);
process.exitCode = failed.length ? 1 : 0;
