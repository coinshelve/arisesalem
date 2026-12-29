/**
 * Closes the school for a few days, puts up a notice and switches special days on, looking at
 * what parents see after each.
 */
import { dayFrom, tooWide, violations } from "./kit.mjs";

export default async function notices(kit) {
  const { page, check, expect, step, base } = kit;
  const strip = () => kit.strip();
  const sees = (name, right) => expect(name, strip, right);
  const send = () => page.locator(".notice-form button[type=submit]").click();
  const words = () => page.getByLabel("What parents read first");
  const more = () => page.getByLabel("A little more");
  const entry = (name) => page.locator(".entries .entry", { hasText: name });
  const day = (name) => page.locator(".day", { has: page.locator("h3", { hasText: new RegExp(`^${name}$`) }) });
  const closeDone = async () => {
    await page.locator(".done a", { hasText: "Done" }).click();
    await page.waitForURL(/notices$/);
  };

  await step("closing the school", async () => {
    await kit.signIn();
    await kit.go("/admin/notices?new=closed");
    await page.locator(".pick", { hasText: "Heavy rain" }).click();
    await expect("the words write themselves", async () => [await words().inputValue(), await more().inputValue()].join(" / "), (seen) => /^School closed on \w+day, .+ \/ Because of heavy rain\. We open again on/.test(seen));
    await page.getByLabel("Last day closed").fill(dayFrom(3));
    await expect("and follow the days chosen", () => words().inputValue(), (seen) => /^School closed from .* to /.test(seen));
    await more().fill("Because of heavy rain. Buses will not run.");
    await page.locator(".pick", { hasText: "Election" }).click();
    check("what was typed is never written over", (await more().inputValue()) === "Because of heavy rain. Buses will not run.");
    const found = await violations(page);
    check("the notice form has no accessibility violations", found.length === 0, found.join("; "));
    await send();
    await page.locator(".done").waitFor();
    const message = decodeURIComponent((await page.locator(".done a", { hasText: "WhatsApp" }).getAttribute("href")) ?? "");
    check("the message to forward to parents is ready", message.includes("School closed from") && message.includes("Buses will not run"), message);
    await sees("parents see the closure", (seen) => /School closed from .*Buses will not run/.test(seen));
    check("and the page under it is as before", (await kit.parent.locator("h1").count()) === 1);
  });

  await step("a notice, and what stops one", async () => {
    await kit.go("/admin/notices?new=notice");
    await send();
    await expect("an empty notice is stopped", () => page.locator(".notice-form .error").count(), (count) => count === 1);
    await page.getByLabel("The notice", { exact: true }).fill("Parent–teacher meeting this Saturday");
    await page.getByLabel("Where it leads").fill("school-day");
    await send();
    await expect("so is a link that leads nowhere", () => page.locator(".notice-form .error").allTextContents(), (all) => /https/.test(all.join()));
    await page.getByLabel("Where it leads").fill("/school-day");
    await send();
    await page.locator(".done").waitFor();
    await sees("the closure still comes first", (seen) => /School closed/.test(seen) && !/meeting/.test(seen));
    await closeDone();
    await expect("both are listed", () => page.locator(".entries .entry").count(), (count) => count === 2);
    await entry("School closed").locator("button", { hasText: "Take down" }).click();
    await sees("taken down, the notice shows with its link", (seen) => /Parent–teacher meeting this Saturday/.test(seen) && /Read more/.test(seen));
    await page.locator(".said button", { hasText: "Undo" }).click();
    await sees("undo puts the closure back", (seen) => /School closed/.test(seen));
    await entry("Parent–teacher").locator("a", { hasText: "Change" }).click();
    await page.waitForURL(/change=/);
    await expect("the notice opens as it was", () => page.getByLabel("The notice", { exact: true }).inputValue(), (value) => value === "Parent–teacher meeting this Saturday");
    await page.getByLabel("The notice", { exact: true }).fill("Parent–teacher meeting on Saturday");
    await send();
    await page.locator(".done").waitFor();
    await closeDone();
    await expect("a notice can be changed", () => page.locator(".entries").innerText(), (seen) => seen.includes("meeting on Saturday"));
    for (const name of ["School closed", "Parent–teacher"]) {
      const before = await page.locator(".entries .entry").count();
      await entry(name).locator("button", { hasText: "Take down" }).click();
      await expect(`"${name}" is taken down`, () => page.locator(".entries .entry").count(), (count) => count === before - 1);
    }
    await sees("nothing is left up", (seen) => seen === "");
  });

  await step("special days", async () => {
    const today = dayFrom(0);
    await day("Pongal").locator("button", { hasText: "Set the date" }).click();
    await page.getByLabel("Its next date").fill(today);
    await day("Pongal").locator("button", { hasText: "Save" }).click();
    await expect("a day that moves takes its date", () => day("Pongal").locator(".switch").count(), (count) => count === 1);
    await day("Pongal").locator(".switch").click();
    await sees("its greeting shows on the day", (seen) => /Happy Pongal/.test(seen));
    await day("Pongal").locator(".switch").click();
    await sees("and goes when switched off", (seen) => seen === "");
    await page.locator("button", { hasText: "Add a day of our own" }).click();
    await page.getByLabel("Name of the day").fill("Founder's Day");
    await page.getByLabel("Date", { exact: true }).fill(today);
    await page.locator(".own-day button[type=submit]").click();
    await sees("a day of the school's own", (seen) => /Founder's Day/.test(seen));
    await day("Founder's Day").locator("button", { hasText: "Remove" }).click();
    await sees("which can be removed", (seen) => seen === "");
    await expect("from the list too", () => day("Founder's Day").count(), (count) => count === 0);
    await day("Pongal").locator("button", { hasText: "Change" }).click();
    await page.getByLabel("Its next date").fill("");
    await day("Pongal").locator("button", { hasText: "Save" }).click();
    await expect("a date can be cleared", () => day("Pongal").locator(".leaf-none").count(), (count) => count === 1);
    check("the page of notices fits the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
    check("a stranger is sent to the sign-in", (await fetch(`${base}/admin/notices`, { redirect: "manual" })).status >= 300);
  });
}
