/**
 * Lays every page out at the screen sizes people actually hold (small phones to wide desktops,
 * upright and on their side) and looks for what goes wrong on a small screen: a page that
 * scrolls sideways, words or pictures hanging off the edge, a word broken over two lines, text too
 * small to read, things too small to press, form boxes that make an iPhone zoom in, and a header
 * and action bar that leave too little room for the page itself.
 *
 *   npm run build && npm run start -- --port 3100      (in one terminal)
 *   npm run test:responsive                            (in another: every page, every size)
 *   npm run test:responsive -- /admissions /contact    (only these pages)
 *
 * Options (environment): BASE_URL. ENGINE=webkit or firefox runs the same checks in Safari's or
 * Firefox's engine once it is installed (npx playwright-core install webkit firefox); the
 * default is the Chrome or Edge already on the machine. ADMIN_PASSWORD signs in before /admin
 * is measured, so the panel itself is checked and not only its sign-in box.
 *
 * A screen size is a width and a height in CSS pixels, which is what a layout responds to: a
 * phone's make, model and system version change nothing else that this can see. What it cannot
 * see is how a particular browser version draws the page; README, "Testing", says which
 * browsers the stylesheet needs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import * as playwright from "playwright-core";
import { launch } from "./browser.mjs";

const base = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const engine = process.env.ENGINE ?? "chromium";
const password = process.env.ADMIN_PASSWORD ?? "";

/** Widths and heights in CSS pixels, with the kind of device each stands for. */
const screens = [
  // Phones, upright
  { name: "narrowest phones (older Galaxy Fold, closed)", width: 280, height: 653, touch: true },
  { name: "iPhone SE 1st generation, small Android", width: 320, height: 568, touch: true },
  { name: "Galaxy S and A, Moto G, Redmi", width: 360, height: 740, touch: true },
  { name: "iPhone SE 2nd and 3rd generation, iPhone 8", width: 375, height: 667, touch: true },
  { name: "iPhone 12 to 16", width: 390, height: 844, touch: true },
  { name: "Pixel, OnePlus, larger Galaxy", width: 412, height: 915, touch: true },
  { name: "iPhone Plus and Pro Max", width: 430, height: 932, touch: true },
  // Phones on their side
  { name: "iPhone SE on its side", width: 667, height: 375, touch: true },
  { name: "Galaxy S on its side", width: 740, height: 360, touch: true },
  { name: "iPhone 12 to 16 on its side", width: 844, height: 390, touch: true },
  { name: "Pixel on its side", width: 915, height: 412, touch: true },
  // Opened phones and tablets
  { name: "opened phone (Surface Duo, Galaxy Z Fold)", width: 540, height: 720, touch: true },
  { name: "iPad and iPad mini", width: 768, height: 1024, touch: true },
  { name: "iPad Air and iPad Pro 11", width: 820, height: 1180, touch: true },
  { name: "Surface Pro", width: 912, height: 1368, touch: true },
  { name: "iPad on its side", width: 1024, height: 768, touch: true },
  { name: "iPad Air and newer iPads on their side", width: 1180, height: 820, touch: true },
  { name: "iPad Pro 12.9 on its side", width: 1366, height: 1024, touch: true },
  // Laptops and desktops
  { name: "small laptop", width: 1280, height: 720 },
  { name: "Windows laptop", width: 1366, height: 768 },
  { name: "MacBook Air", width: 1440, height: 900 },
  { name: "Windows laptop at 125% scaling", width: 1536, height: 864 },
  { name: "full HD desktop", width: 1920, height: 1080 },
  { name: "large desktop", width: 2560, height: 1440 },
  // A browser zoomed in behaves as a smaller screen: 1280 by 720 at 200% and at 400% (the size
  // WCAG asks a page to reflow at).
  { name: "small laptop zoomed to 200%", width: 640, height: 360 },
  { name: "small laptop zoomed to 400%", width: 320, height: 180 },
];

/**
 * A phone set to large text makes every letter bigger without widening the screen. Tried here by
 * enlarging the page's base size, which also enlarges spacing and so is a little harder on the
 * layout than the phone setting itself.
 */
const largeText = [
  { name: "Galaxy S with large text", width: 360, height: 740, touch: true, text: 130 },
  { name: "iPhone 12 to 16 with larger text", width: 390, height: 844, touch: true, text: 150 },
];

const results = [];
const notes = new Map();
const check = (group, name, ok, detail = "") => results.push({ group, name, ok: Boolean(ok), detail });
const started = Date.now();
const progress = (label) => process.stderr.write(`[${Math.round((Date.now() - started) / 1000)}s] ${label}\n`);

/**
 * Runs in the page. Returns what is wrong with the layout as it stands, as short descriptions.
 * `screen` is the size being tried.
 */
function measure(screen) {
  const width = screen.width;
  const label = (node) => {
    const classes = typeof node.className === "string" && node.className ? `.${node.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
    const words = (node.innerText || node.getAttribute("aria-label") || node.getAttribute("alt") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${classes}${words ? ` "${words}"` : ""}`;
  };
  const styleOf = (node) => getComputedStyle(node);
  const shown = (node) => {
    if (!node.isConnected || node.closest("[hidden], dialog:not([open]), details:not([open]) > :not(summary), noscript, template")) return false;
    const box = node.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return false;
    const style = styleOf(node);
    return style.visibility === "visible" && style.display !== "none" && Number(style.opacity) > 0.01;
  };
  /** Drawn for the eye only, or hidden from it on purpose: neither is something a reader loses. */
  const decorative = (node) => Boolean(node.closest('[aria-hidden="true"], .sr-only'));
  /** The nearest ancestor that cuts off or scrolls what sticks out sideways, and which of the two it does. */
  const clipper = (node) => {
    for (let parent = node.parentElement; parent && parent !== document.documentElement; parent = parent.parentElement) {
      const overflow = styleOf(parent).overflowX;
      if (overflow === "auto" || overflow === "scroll") return "scrolls";
      if (overflow === "hidden" || overflow === "clip") {
        const box = parent.getBoundingClientRect();
        // A clipping box that is itself inside the screen is what cuts the node off.
        if (box.right <= width + 1 && box.left >= -1) return "cuts";
      }
    }
    return "";
  };

  const problems = { overflow: [], offscreen: [], cut: [], small: [], targets: [], zoom: [], bars: [], narrow: [], split: [] };
  const counts = { targetsUnder44: 0 };

  // 1. The page itself must not scroll sideways.
  const extra = document.documentElement.scrollWidth - width;
  if (extra > 0) problems.overflow.push(`the page is ${extra}px wider than the screen`);

  // 2. Nothing a reader needs may hang off either edge.
  const readable = "h1, h2, h3, h4, h5, p, li, dt, dd, a, button, label, legend, input, select, textarea, img, picture, table, th, td, figcaption, time, summary";
  for (const node of document.querySelectorAll(readable)) {
    if (!shown(node) || decorative(node)) continue;
    const box = node.getBoundingClientRect();
    // Wholly off the screen is hidden on purpose (a skip link waiting for the keyboard); partly off is the fault.
    if (box.right <= 0 || box.left >= width) continue;
    const over = Math.max(box.right - width, -box.left);
    if (over <= 1) continue;
    const how = clipper(node);
    if (how === "scrolls") continue; // a strip that is meant to be moved sideways
    // Words inside a box that hangs out are reported once, by the outermost element.
    if (node.parentElement?.closest(readable) && (() => {
      const outer = node.parentElement.closest(readable).getBoundingClientRect();
      return Math.max(outer.right - width, -outer.left) > 1;
    })()) continue;
    (how === "cuts" ? problems.cut : problems.offscreen).push(`${label(node)} is ${Math.round(over)}px past the edge`);
  }

  // 3. Text must be large enough to read: nothing under 12px.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seenSmall = new Set();
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    if (!text.nodeValue.trim()) continue;
    const parent = text.parentElement;
    if (!parent || seenSmall.has(parent) || !shown(parent) || decorative(parent)) continue;
    const size = parseFloat(styleOf(parent).fontSize);
    if (size < 12) {
      seenSmall.add(parent);
      problems.small.push(`${label(parent)} is set at ${Math.round(size * 10) / 10}px`);
    }
  }

  // 4. On a touch screen, everything pressable needs room for a finger: 24 by 24 CSS pixels at the
  //    least (WCAG 2.2, 2.5.8). A link inside a sentence is exempt there, as its size is the text's.
  if (screen.touch) {
    const pressable = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [tabindex]:not([tabindex='-1'])";
    for (const node of document.querySelectorAll(pressable)) {
      if (node.disabled || decorative(node)) continue;
      // A tick box or option inside its label is pressed through the label.
      const target = node.matches("input[type=checkbox], input[type=radio]") ? (node.closest("label") ?? node) : node;
      if (!shown(target)) continue;
      const box = target.getBoundingClientRect();
      const inSentence =
        target.tagName === "A" &&
        styleOf(target).display.startsWith("inline") &&
        (target.parentElement?.innerText ?? "").replace(/\s+/g, " ").trim().length > (target.innerText ?? "").replace(/\s+/g, " ").trim().length + 2;
      if (inSentence) continue;
      if (box.width < 24 || box.height < 24) {
        problems.targets.push(`${label(target)} is ${Math.round(box.width)} by ${Math.round(box.height)}px`);
      } else if (box.height < 44 && box.width < 44) {
        counts.targetsUnder44 += 1;
      }
    }

    // 5. An iPhone zooms the whole page in when a box with text under 16px is pressed.
    for (const node of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea")) {
      if (!shown(node)) continue;
      const size = parseFloat(styleOf(node).fontSize);
      if (size < 16) problems.zoom.push(`${label(node)} is set at ${size}px`);
    }
  }

  // 6. What stays fixed to the top and bottom of the screen must leave most of it for the page.
  let fixedHeight = 0;
  const bars = [];
  for (const node of document.querySelectorAll("body *")) {
    const position = styleOf(node).position;
    if ((position !== "fixed" && position !== "sticky") || !shown(node)) continue;
    const box = node.getBoundingClientRect();
    if (box.width < width * 0.6) continue;
    // Measured with the page moved down a little, which is when a sticky bar is holding its place.
    const atTop = box.top <= 1 && box.bottom > 0;
    const atBottom = Math.abs(box.bottom - innerHeight) <= 1;
    if (atTop || atBottom) {
      fixedHeight += box.height;
      bars.push(`${label(node).split(" ")[0]} ${Math.round(box.height)}px`);
    }
  }
  if (fixedHeight > innerHeight * 0.4) {
    problems.bars.push(`${Math.round(fixedHeight)}px of a ${innerHeight}px screen stays fixed (${bars.join(", ")})`);
  }

  // 7. A column of words squeezed to a few letters wide is unreadable even if nothing overflows.
  //    Only the words a reader sees are counted, not a longer wording kept for screen readers.
  const seenWords = (node) => {
    let words = "";
    const texts = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let text = texts.nextNode(); text; text = texts.nextNode()) {
      if (text.parentElement && !decorative(text.parentElement) && shown(text.parentElement)) words += text.nodeValue;
    }
    return words.replace(/\s+/g, " ").trim();
  };
  for (const node of document.querySelectorAll("main p, main li, main dd, main h1, main h2, main h3")) {
    if (!shown(node) || decorative(node)) continue;
    const box = node.getBoundingClientRect();
    if (box.width < 120 && seenWords(node).length >= 40) problems.narrow.push(`${label(node)} is only ${Math.round(box.width)}px wide`);
  }

  // 8. A word too long for its line is broken wherever the line ends ("Dimensions" and then its full
  //    stop). An address or a hyphenated word has places of its own to break, so those are left out.
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let text = texts.nextNode(); text; text = texts.nextNode()) {
    const breaks = /[-\u2013\u00ad\u200b/@_]/; // hyphen, dash, the two invisible break marks, and an address's parts
    const words = [...text.nodeValue.matchAll(/\S{7,}/g)].filter((word) => !breaks.test(word[0]) && !/\w\.\w/.test(word[0]));
    if (words.length === 0 || !shown(text.parentElement) || decorative(text.parentElement)) continue;
    for (const word of words) {
      range.setStart(text, word.index);
      range.setEnd(text, word.index + word[0].length);
      const lines = [...range.getClientRects()].filter((rect) => rect.width > 0.5);
      if (lines.length > 1 && Math.abs(lines.at(-1).top - lines[0].top) > lines[0].height * 0.5) problems.split.push(`"${word[0]}" in ${label(text.parentElement)}`);
    }
  }

  return { problems, counts, height: document.documentElement.scrollHeight };
}

const names = {
  overflow: "the page does not scroll sideways",
  offscreen: "nothing hangs off the edge of the screen",
  cut: "no words or pictures are cut off at the edge",
  small: "no text is under 12px",
  targets: "everything pressable is at least 24 by 24px",
  zoom: "no form box makes an iPhone zoom in",
  bars: "the fixed header and action bar leave room for the page",
  narrow: "no column of words is squeezed too thin to read",
  split: "no word is broken over two lines",
};

async function open(browser, touch, extra = {}) {
  const context = await browser.newContext({
    viewport: { width: touch ? 390 : 1280, height: touch ? 844 : 720 },
    reducedMotion: "reduce",
    hasTouch: touch,
    // WebKit and Firefox builds take no "mobile" switch; the screen size and touch are what matter here.
    ...(engine === "chromium" && { isMobile: touch }),
    ...extra,
  });
  const page = await context.newPage();
  return { context, page };
}

async function load(page, path) {
  const response = await page.goto(base + path, { waitUntil: "load", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  if (path === "/admin" && password && (await page.getByLabel("Password").count())) {
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByRole("heading", { name: "Admissions campaign" }).waitFor({ timeout: 15000 });
  }
  return response;
}

async function settle(page, screen) {
  await page.setViewportSize({ width: screen.width, height: screen.height });
  await page.evaluate(
    (percent) =>
      new Promise((resolve) => {
        document.documentElement.style.fontSize = percent ? `${percent}%` : "";
        // Moved a little way down the page, so whatever sticks to the top is in its sticking place.
        window.scrollTo({ top: 500, behavior: "instant" });
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 120)));
      }),
    screen.text ?? 0,
  );
}

const browser = engine === "chromium" ? await launch() : await playwright[engine].launch();

let paths = process.argv.slice(2).map((route) => `/${route.replace(/^.*\/Git\//, "").replace(/^\/+/, "")}`);
if (paths.length === 0) {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  paths.push("/admin");
}

for (const path of paths) {
  progress(path);
  // Touch screens and screens with a mouse, side by side, each in a browser window of its own
  const lookAt = async (touch) => {
    const { context, page } = await open(browser, touch);
    await load(page, path);
    if (touch) {
      const viewport = await page.evaluate(() => document.querySelector('meta[name="viewport"]')?.getAttribute("content") ?? "");
      check(
        "viewport",
        `${path} fits itself to the device and can be zoomed`,
        /width=device-width/.test(viewport) && !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/.test(viewport),
        viewport,
      );
    }
    for (const screen of [...screens, ...largeText].filter((one) => Boolean(one.touch) === touch)) await tryScreen(page, screen);
    await context.close();
  };
  const tryScreen = async (page, screen) => {
    await settle(page, screen);
    const { problems, counts } = await page.evaluate(measure, screen);
    const size = `${screen.width} by ${screen.height}${screen.text ? `, text at ${screen.text}%` : ""}`;
    for (const [kind, found] of Object.entries(problems)) {
      // With the text enlarged, small text and small targets are not the question: fitting is.
      if (screen.text && ["small", "targets", "zoom", "bars"].includes(kind)) continue;
      // The narrowest phones are a stress test: a sideways scroll there fails, finer points are noted.
      const stress = screen.width < 320 && kind !== "overflow";
      if (stress) {
        if (found.length) notes.set(`${path} at ${size}: ${names[kind]}`, found.slice(0, 3).join("; "));
        continue;
      }
      check(names[kind], `${path} at ${size} (${screen.name})`, found.length === 0, found.slice(0, 4).join("; "));
    }
    if (counts.targetsUnder44 && screen.width === 360) notes.set(`${path}: pressable things between 24px and 44px`, String(counts.targetsUnder44));
  };
  await Promise.all([lookAt(true), lookAt(false)]);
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
  "test-output/responsive.json",
  JSON.stringify({ base, engine, pages: paths.length, screens: screens.length + largeText.length, passed: results.length - failed.length, failed: failed.length, summary, results, notes: [...notes] }, null, 2),
);

console.log(`${paths.length} pages at ${screens.length + largeText.length} screen sizes, in the ${engine} engine.\n`);
console.log(summary.join("\n"));
console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
for (const result of failed) console.log(`FAIL [${result.group}] ${result.name}${result.detail ? `: ${result.detail}` : ""}`);
if (notes.size) console.log(`\n${notes.size} notes are in test-output/responsive.json.`);
process.exitCode = failed.length ? 1 : 0;
