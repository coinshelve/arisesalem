/**
 * Screenshots of single sections, for reviewing one part of a page at several widths.
 *
 *   npm run build && npm run start -- --port 3100     (in one terminal)
 *   node scripts/section-shots.mjs / .year-section .path   (in another)
 *
 * Options (environment): BASE_URL, OUT, WIDTHS. The first argument is the route; the rest are
 * CSS selectors. Each match is scrolled into view, its photographs are given time to load,
 * and it is captured on its own.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { launch } from "./browser.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3100";
const out = path.resolve(process.env.OUT ?? "test-output/sections");
const widths = (process.env.WIDTHS ?? "1440,390").split(",").map(Number);
const [rawRoute = "/", ...selectors] = process.argv.slice(2);
// Git Bash rewrites a leading slash into a Windows path, so the route may be given without it.
const route = `/${rawRoute.replace(/^.*\/Git\//, "").replace(/^\/+/, "")}`;

await mkdir(out, { recursive: true });
const browser = await launch();
const problems = [];

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: width >= 1024 ? 900 : 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.push(`@${width} error: ${error.message}`));
  page.on("console", (message) => message.type() === "error" && problems.push(`@${width} console: ${message.text()}`));
  await page.goto(base + route, { waitUntil: "load", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});

  for (const selector of selectors) {
    const section = page.locator(selector).first();
    if (!(await section.count())) {
      problems.push(`@${width} missing: ${selector}`);
      continue;
    }
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    // An embedded map draws itself in several steps after it loads.
    if (await section.locator("iframe").count()) await page.waitForTimeout(5000);
    await Promise.race([
      section.evaluate((element) =>
        Promise.all(
          [...element.querySelectorAll("img")].map((image) =>
            image.complete ? null : new Promise((resolve) => image.addEventListener("load", resolve, { once: true })),
          ),
        ),
      ),
      page.waitForTimeout(5000),
    ]);
    const name = `${route === "/" ? "home" : route.slice(1).replace(/\//g, "-")}${selector.replace(/[^a-z0-9]+/gi, "-")}-${width}.png`;
    await section.screenshot({ path: path.join(out, name) });
    console.log("saved", name);
  }
  await context.close();
}

await browser.close();
if (problems.length) {
  console.log(problems.join("\n"));
  process.exitCode = 1;
}
