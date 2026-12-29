/**
 * Fills the school year after the last one written in the code: from last year's entries, from a
 * pasted list and by hand. Publishes it, looks at what parents see, takes it off and deletes it.
 */
import { plain, tooWide, violations } from "./kit.mjs";
import { source } from "../source.mjs";

export default async function calendar(kit) {
  const { page, parent, check, expect, step, base } = kit;
  const { schoolYears } = await source("content/calendars");
  const { yearLabel } = await source("content/year");
  const { runningYear } = await source("lib/attention");
  const { todayInIndia } = await source("lib/enquiry");

  const last = schoolYears.reduce((latest, year) => (year.startYear > latest.startYear ? year : latest));
  const next = last.startYear + 1;
  const before = yearLabel(last.startYear);
  const after = yearLabel(next);
  const entries = last.months.reduce((total, month) => total + month.days.length, 0);

  const look = () => kit.read("/school-day", "#calendar");
  /** Which year the page shows, not merely which it mentions: its lead sentence names it. */
  const shows = (text, label) => new RegExp(`The ${label} calendar(, as the school has published it,)? day by day`).test(text);
  const month = (name) => page.locator(".cal-month", { has: page.locator("h2", { hasText: new RegExp(`^${name}`) }) });
  const monthText = (name) => month(name).innerText();
  const state = () => page.locator(".save-state").innerText().then(plain);
  const waiting = () => page.locator(".cal-waiting li").count();
  const press = async (name) => {
    await page.locator(".save-buttons button", { hasText: name }).click();
    await page.waitForFunction(() => !/Saving|Publishing/.test(document.querySelector(".save-state")?.textContent ?? "Saving"));
    await kit.wait(150);
  };
  const open = () => page.locator(".cal-open");
  const errors = () => page.locator(".cal .error").allTextContents().then((all) => all.join(" "));
  let first = 0;

  await step(`${after} starts from ${before}`, async () => {
    await kit.signIn();
    await kit.go(`/admin/calendar/${next}`);
    await page.locator("button", { hasText: "Bring them across" }).click();
    await expect("every entry comes across", async () => (await waiting()) + (await page.locator(".cal-row").count()), (count) => count === entries);
    first = await waiting();
    const [august, december, january, october] = await Promise.all(["August", "December", "January", "October"].map(monthText));
    check("days that never move are dated", /15\s*Independence Day/.test(august) && /25\s*Christmas/.test(december) && /26\s*Republic Day/.test(january) && /1\s*New Year's Day/.test(january), [august, december, january]);
    check("the festivals that move are not", !/Pongal|Diwali|Bakrid/.test(august + december + january + october));
    check("last year's date stands beside each one waiting", /Last year: \d/.test(await page.locator(".cal-waiting").innerText()));
    check("the school's rules come too", /attendance/.test(await page.locator(".cal-foot textarea").inputValue()));
    const found = await violations(page);
    check("the calendar editor has no accessibility violations", found.length === 0, found.join("; "));
  });

  await step("dates typed down the list", async () => {
    const boxes = page.locator('.cal-waiting [data-box="day"]');
    await boxes.first().click();
    await page.keyboard.type("1");
    await expect("the weekday shows as the date is typed", () => page.locator(".cal-waiting li").first().innerText(), (text) => /(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day/.test(text));
    check("and the entry waits while it is typed", (await waiting()) === first);
    await page.keyboard.press("Enter");
    await expect("then it goes to its month", waiting, (count) => count === first - 1);
    await expect("with Enter left on the next date to type", () => page.evaluate(() => Boolean(document.activeElement?.closest(".cal-waiting li"))), (inside) => inside);
    await page.locator(".cal-waiting li").first().locator("button", { hasText: "Leave out" }).click();
    await expect("an entry can be left out", waiting, (count) => count === first - 2);
    await page.locator(".said button", { hasText: "Undo" }).click();
    await expect("and put back", waiting, (count) => count === first - 1);
  });

  await step("a draft, which only the office sees", async () => {
    await expect("nothing is saved yet", state, (text) => /Not saved yet/.test(text));
    await press("Save draft");
    await expect("saved as a draft", state, (text) => /Draft: only the office sees it/.test(text));
    const seen = await look();
    check("parents still see the last one", shows(seen, before) && !shows(seen, after), seen.slice(0, 200));
    await kit.go("/admin/calendar");
    const line = await page.locator(".cal-year", { has: page.locator("h2", { hasText: after }) }).innerText();
    check("the list of years says how it stands", /Draft/.test(line) && /still without a date/.test(line), line);
    await page.locator(".cal-year h2 a", { hasText: after }).click();
    await page.waitForURL(new RegExp(`calendar/${next}`));
    await expect("the draft is as it was left", waiting, (count) => count === first - 1);
  });

  await step("a pasted list", async () => {
    await page.locator("button", { hasText: "Paste more dates" }).click();
    await page.locator(".paste textarea").fill(`13 to 17 July\tPeriodic Assessment 1\n25/07/${next} Parent–teacher meeting 1\n20 October Ayudha Pooja\nSports Day for everyone\n8 November: Diwali`);
    await page.locator("button", { hasText: "Read the dates" }).click();
    await expect("dates are read into their months", () => monthText("July"), (text) => /13–17\s*Periodic Assessment 1/.test(text) && /25\s*Parent–teacher meeting 1/.test(text));
    await expect("and what is new is added", () => monthText("October"), (text) => /20\s*Ayudha Pooja/.test(text));
    await expect("a line without a date stays to be put right", () => page.locator(".paste textarea").inputValue(), (value) => value === "Sports Day for everyone");
    check("and says why", /no date that could be read/.test(await page.locator(".paste-read").innerText()));
    await page.locator(".paste button", { hasText: "Close" }).click();
  });

  await step("an entry by hand", async () => {
    await month("March").locator("button", { hasText: "Add a day" }).click();
    await open().waitFor();
    await page.keyboard.type("6");
    await open().getByLabel("What happens").fill("Annual Day celebration");
    await page.keyboard.press("Enter");
    await expect("Enter opens the next new day", async () => `${await open().count()} ${await monthText("March")}`, (text) => /^1 [\s\S]*6\s*Annual Day celebration/.test(text));
    await page.keyboard.press("Escape");
    await expect("and Escape leaves it", () => open().count(), (count) => count === 0);
    await page.locator(".cal-row", { hasText: "Annual Day celebration" }).click();
    await open().getByLabel("Last day, if it lasts longer").fill("4");
    await open().locator("button", { hasText: "Done" }).click();
    await press("Publish");
    await expect("a last day before the first is stopped", errors, (text) => /last day has to be after/.test(text));
    await page.locator(".cal-row", { hasText: "Annual Day celebration" }).click();
    await open().getByLabel("Last day, if it lasts longer").fill("");
    await open().getByLabel(/Only the week/).check();
    await open().locator("button", { hasText: "Done" }).click();
  });

  await step("publishing", async () => {
    await press("Publish");
    await expect("published", state, (text) => /On the website/.test(text));
    const seen = await look();
    check("parents see the new year", shows(seen, after) && seen.includes("Independence Day") && seen.includes("Week 1 Annual Day celebration"), seen.slice(0, 500));
    // Whether it is the running year depends on the day the test is run.
    const over = runningYear(todayInIndia()) > next;
    check("with a line about its age only once it is over", seen.includes("latest calendar the school has published") === over, seen.slice(0, 200));
    check("entries without a date are not shown", !/Bakrid|Pongal/.test(seen));
    check("the year before stays linked as a PDF, and no link is broken", (await parent.locator(".calendar-links a").count()) === 1, await parent.locator(".calendar-links").innerText());
  });

  await step("taking it off and deleting it", async () => {
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("button", { hasText: "Take it off the website" }).click();
    await expect("taken off, and kept as a draft", state, (text) => /Draft/.test(text));
    await expect("parents are back on the last one", look, (text) => shows(text, before) && !shows(text, after));
    await page.locator("button", { hasText: "Delete this calendar" }).click();
    await page.locator("button", { hasText: "Yes, delete all" }).click();
    await page.waitForURL(/\/admin\/calendar$/);
    const line = page.locator(".cal-year", { has: page.locator("h2", { hasText: after }) });
    await expect("deleted", async () => ((await line.count()) ? line.innerText() : "not listed"), (text) => /Not in yet|not listed/.test(text));
    await kit.go(`/admin/calendar/${last.startYear}`);
    check("a calendar written in the code cannot be taken off", (await page.locator("button", { hasText: "Take it off" }).count()) === 0);
    await kit.go(`/admin/calendar/${next + 30}`);
    check("a year far off is not found", (await page.locator(".cal").count()) === 0);
    await kit.go(`/admin/calendar/${next}`);
    check("the editor fits the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
    check("a stranger is sent to the sign-in", (await fetch(`${base}/admin/calendar`, { redirect: "manual" })).status >= 300);
  });
}
