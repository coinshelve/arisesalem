/**
 * Full-page screenshots at the widths the design is checked against.
 *
 *   npm run build && npm run start -- --port 3100     (in one terminal)
 *   npm run screenshots -- / /admissions              (in another)
 *
 * Options (environment): BASE_URL, OUT, WIDTHS, FULL=0 for the first screen only,
 * MOTION=1 to keep animations on.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { launch } from "./browser.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3100";
const out = path.resolve(process.env.OUT ?? "test-output/screenshots");
const widths = (process.env.WIDTHS ?? "1440,1024,768,390,360").split(",").map(Number);
const full = process.env.FULL !== "0";
// Git Bash rewrites a leading slash into a Windows path, so routes may be given without it.
const routes = (process.argv.length > 2 ? process.argv.slice(2) : ["/"]).map(
  (route) => `/${route.replace(/^.*\/Git\//, "").replace(/^\/+/, "")}`,
);

await mkdir(out, { recursive: true });
const browser = await launch();
const problems = [];

for (const route of routes) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width >= 1024 ? 900 : 844 },
      reducedMotion: process.env.MOTION === "1" ? "no-preference" : "reduce",
    });
    const page = await context.newPage();
    page.on("console", (m) => m.type() === "error" && problems.push(`${route} @${width} console: ${m.text()}`));
    page.on("pageerror", (e) => problems.push(`${route} @${width} error: ${e.message}`));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${route} @${width} ${r.status()} ${r.url()}`));
    await page.goto(base + route, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});

    if (full) {
      // Walk down the page at a reading pace, so that lazy photographs are requested before the
      // capture (a faster walk passes them before the browser asks for them).
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 200));
        }
        window.scrollTo(0, 0);
        // Lazy photographs inside closed panels or sideways scrollers never load, so do not wait forever.
        await Promise.race([
          Promise.all(
            [...document.images]
              .filter((i) => i.getClientRects().length)
              .map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))),
          ),
          new Promise((r) => setTimeout(r, 6000)),
        ]);
      });
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) problems.push(`${route} @${width} horizontal overflow of ${overflow}px`);

    const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
    await page.screenshot({ path: path.join(out, `${name}-${width}.png`), fullPage: full });
    await context.close();
  }
}

await browser.close();
console.log(`Saved ${routes.length * widths.length} screenshot(s) to ${out}`);
console.log(problems.length ? problems.join("\n") : "No console errors, failed requests or overflow.");
