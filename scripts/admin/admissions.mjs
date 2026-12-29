/**
 * Every control on the panel's Admissions page, with the public page looked at after each save:
 * the last date, the seats, an offer, an open day, a line of news, the school year and closing.
 */
import { dayFrom, tooWide, violations } from "./kit.mjs";
import { source } from "../source.mjs";

export default async function admissions(kit) {
  const { page, check, expect, step, base } = kit;
  const { admissionYear } = await source("lib/classes");
  const { plainDay } = await source("lib/campaign");

  // The year the website is admitting to today, and the one the office picks by hand below.
  const start = admissionYear(dayFrom(0));
  const written = (from, dash = "-") => `${from}${dash}${String(from + 1).slice(2)}`;

  const state = () => page.locator(".save-state").innerText();
  const look = (path = "/admissions") => kit.read(path, "main");
  const add = (name) => page.locator(".part-add", { hasText: name }).click();
  const part = (id) => page.locator("section", { has: page.locator(`#${id}-title`) });
  /** Saves, and waits for the panel to say what became of it. */
  const save = async () => {
    await page.locator(".save-buttons button[type=submit]").click();
    await page.waitForFunction(() => !/Saving/.test(document.querySelector(".save-state")?.textContent ?? "Saving"));
    await kit.wait(150);
  };
  const saved = (name) => expect(name, state, (seen) => /The website shows this/.test(seen));
  const refused = (name, words) => expect(name, async () => (await page.locator(".error").allTextContents()).join(" "), (seen) => words.test(seen));

  await step("the page starts with nothing to save", async () => {
    await kit.signIn();
    await kit.go("/admin/admissions");
    await saved("nothing to save until something changes");
    const found = await violations(page);
    check("the Admissions desk has no accessibility violations", found.length === 0, found.join("; "));
  });

  await step("a last date", async () => {
    await add("Set a last date");
    await page.getByLabel("Last date", { exact: true }).fill(dayFrom(20));
    await expect("typing marks it unsaved", state, (seen) => /Not saved yet/.test(seen));
    await save();
    await saved("the last date is saved");
    const seen = await look();
    check("and is on the page, counting", seen.includes("Last date to apply") && seen.includes("20 days left"), seen.slice(0, 300));
  });

  await step("seats", async () => {
    await add("Show the seats left");
    await page.locator("#seat-all").selectOption("open");
    await page.getByLabel("LKG: status", { exact: true }).selectOption("few");
    await page.getByLabel("LKG: how many seats are left").fill("4");
    await page.getByLabel("Grade 10: status").selectOption("full");
    await page.getByLabel("Grade 10: how many seats are left").fill("3");
    await save();
    await refused("a full class cannot have seats left", /Grade 10: a class that is full/);
    await page.getByLabel("Grade 10: how many seats are left").fill("");
    await save();
    await saved("the seats are saved");
    const seen = await look();
    check("and are on the page", /4 seats left/.test(seen) && /Full/.test(seen) && seen.includes(`counted them on ${plainDay(dayFrom(0))}`), seen.slice(0, 700));
    await expect("the desk says what is shown", () => part("seats").innerText(), (text) => /On the page: 15 classes/.test(text));
  });

  await step("an offer, an open day and a line of news", async () => {
    await add("Announce an offer");
    await page.getByLabel("Who it is for").fill("For brothers and sisters");
    await save();
    await refused("an offer needs a title", /title/i);
    await page.getByLabel("The offer", { exact: true }).fill("Test offer, not real");
    await page.getByLabel("Last day of the offer").fill(dayFrom(6));
    await add("open day");
    await page.getByLabel("Day", { exact: true }).fill(dayFrom(9));
    await page.getByLabel("Time", { exact: true }).fill("10 am to 1 pm");
    await add("line of news");
    await page.getByLabel("The line").fill("Assessment on Saturday");
    await save();
    await saved("all three are saved");
    const seen = await look();
    check("and on the page", seen.includes("Test offer, not real") && seen.includes("10 am to 1 pm") && seen.includes("Assessment on Saturday"), seen.slice(0, 700));
    await kit.go("/admin/admissions");
    await expect("everything set is open again after a reload", () => page.locator(".part").count(), (count) => count === 6);
  });

  await step("the school year and the two figures", async () => {
    const picked = start + 1;
    await page.locator(".pick", { hasText: new RegExp(`^${written(picked, "–")}$`) }).click();
    await expect("the banner follows the choice", () => page.locator(".banner-line").innerText(), (text) => text.includes(written(picked)));
    await save();
    const seen = await look();
    check("the year can be chosen by hand", seen.includes(`Admissions Open ${written(picked)}`), seen.slice(0, 120));
    const home = await look("/");
    check("and the home page follows", home.includes(written(picked)) || home.includes(`June ${picked}`), home.slice(0, 300));
    await page.locator(".pick", { hasText: "Follow the date" }).click();
    await page.getByLabel("Its words").nth(1).fill("");
    await save();
    await expect("a figure needs its words", () => page.locator(".figure-pair .error").count(), (count) => count === 1);
    await page.getByLabel("Its words").nth(1).fill("Sports with trainers");
    await save();
    check("and back to the date", (await look()).includes(`Admissions Open ${written(start)}`));
  });

  await step("closing admissions", async () => {
    await page.locator(".part .switch").click();
    await save();
    let seen = await look();
    check("closed, nothing dated is left", !seen.includes(`Open ${written(start)}`) && !/seats left/.test(seen) && !/Test offer/.test(seen) && !/days left/.test(seen), seen.slice(0, 300));
    check("and the form is still offered", /Send an enquiry/i.test(seen));
    await page.locator(".part .switch").click();
    await page.locator(".save-buttons button", { hasText: "Undo" }).click();
    await expect("Undo goes back to what is saved", async () => `${await page.locator("#year-title").innerText()} / ${await state()}`, (text) => /closed/.test(text) && /The website shows this/.test(text));
    await page.locator(".part .switch").click();
    await save();
    seen = await look();
    check("open again", seen.includes(`Admissions Open ${written(start)}`), seen.slice(0, 120));
  });

  await step("taking everything off", async () => {
    for (const id of ["last-date", "seats", "offer", "open-day", "news"]) await part(id).locator("button", { hasText: "Take it off" }).click();
    await save();
    const seen = await look();
    check("all taken off", !/seats left|days left|Test offer|10 am to 1 pm|Assessment on Saturday/.test(seen), seen.slice(0, 500));
    await expect("and the buttons to add are back", () => page.locator(".part-add").count(), (count) => count === 5);
    check("the desk fits the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
    check("a stranger is sent to the sign-in", (await fetch(`${base}/admin/admissions`, { redirect: "manual" })).status >= 300);
  });
}
