/**
 * What every part of the admin panel test shares: a signed-in office on one side, a parent with
 * no sign-in on the other, and a few ways of looking at what each of them sees.
 */
import AxeBuilder from "@axe-core/playwright";

/** Text as a person reads it: one line, ordinary spaces. */
export const plain = (text) => (text ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

/** A day in India, so many days from today, as YYYY-MM-DD. */
export const dayFrom = (count = 0) => new Date(Date.now() + 330 * 60_000 + count * 86_400_000).toISOString().slice(0, 10);

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const firstLine = (error) => String(error?.message ?? error).split("\n")[0];

/** Looks again and again until what is seen is right, for ten seconds at most. Returns the last thing seen. */
export async function until(look, right = Boolean, ms = 10000) {
  const end = Date.now() + ms;
  for (;;) {
    let seen;
    try {
      seen = await look();
    } catch (error) {
      seen = firstLine(error);
    }
    if (right(seen) || Date.now() > end) return seen;
    await pause(80);
  }
}

/** Fits a page: nothing wider than the screen. */
export const tooWide = (page) => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));

export async function violations(page, best = false) {
  const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", ...(best ? ["best-practice"] : [])];
  const found = await new AxeBuilder({ page }).withTags(tags).analyze();
  return found.violations.map((one) => `${one.id}: ${one.nodes.map((node) => node.target.join(" ")).slice(0, 3).join(", ")}`);
}

/**
 * Opens the panel on one copy of the site at one width. `report(name, ok, detail)` records a check.
 */
export async function openPanel({ base, width, password, browser, folder, report }) {
  const small = width < 700;
  const screen = { viewport: { width, height: small ? 844 : 900 }, isMobile: small, hasTouch: small, reducedMotion: "reduce" };
  const problems = [];
  const listen = (page) => {
    page.setDefaultTimeout(15000);
    page.on("pageerror", (error) => problems.push(`script error on ${new URL(page.url()).pathname}: ${firstLine(error)}`));
    page.on("console", (message) => {
      // A page asked for on purpose that is not there is the browser's message, not the site's.
      if (message.type() === "error" && !/status of 40[34]/.test(message.text())) problems.push(`console on ${new URL(page.url()).pathname}: ${message.text().slice(0, 300)}`);
    });
    return page;
  };

  const office = await browser.newContext(screen);
  const outside = await browser.newContext(screen);
  const page = listen(await office.newPage());
  const parent = listen(await outside.newPage());

  const check = (name, ok, detail = "") => report(name, Boolean(ok), typeof detail === "string" ? detail : JSON.stringify(detail));

  const kit = {
    base,
    folder,
    width,
    small,
    browser,
    screen,
    /** The office, signed in to the panel. */
    page,
    office,
    /** A parent, who has never signed in. */
    parent,
    outside,
    check,
    problems,

    wait: pause,

    /** Waits for something to become right, and records whether it did. */
    async expect(name, look, right = Boolean, ms) {
      const seen = await until(look, right, ms);
      check(name, right(seen), seen);
      return seen;
    },

    /** One stage of a part. A stage that breaks is recorded as failed, and the next one still runs. */
    async step(name, run) {
      try {
        await run();
      } catch (error) {
        check(name, false, firstLine(error));
      }
    },

    async signIn(as = page) {
      await as.goto(`${base}/admin/sign-in`, { waitUntil: "networkidle" });
      await as.locator("#admin-password").fill(password);
      await Promise.all([as.waitForURL((url) => !url.pathname.endsWith("sign-in")), as.getByRole("button", { name: "Sign in" }).click()]);
    },

    async go(path, as = page) {
      const answer = await as.goto(base + path, { waitUntil: "load" });
      // Quiet is waited for, not insisted on: the preview of a public page inside the panel can keep asking.
      await as.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
      return answer;
    },

    /** Opens a public page as a parent and returns its words. One look: a save must show at once. */
    async read(path, part = "body") {
      await parent.goto(base + path, { waitUntil: "load" });
      return plain(await parent.locator(part).first().innerText());
    },

    /** The strip at the top of every page, as a parent sees it now. Empty when there is none. */
    async strip(path = "/admissions") {
      await parent.goto(base + path, { waitUntil: "load" });
      return plain((await parent.locator(".strip-item:not([hidden])").allInnerTexts()).join(" | "));
    },

    async close() {
      check("nothing on these pages is wider than the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
      check("no errors in the browser", problems.length === 0, [...new Set(problems)].slice(0, 4).join(" | "));
      await office.close();
      await outside.close();
    },
  };
  return kit;
}
