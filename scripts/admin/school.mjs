/**
 * The panel's School page: phone numbers and hours, the people who lead the school with their
 * photographs, and the board results, each looked at on the public pages after it is saved.
 */
import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import { plain, tooWide, violations } from "./kit.mjs";

export default async function school(kit) {
  const { page, parent, check, expect, step, base, folder } = kit;
  const form = (id) => page.locator(`form#${id}`);
  const state = (id) => form(id).locator(".save-state").innerText();
  const errors = (id) => form(id).locator(".error").allTextContents().then((all) => all.join(" "));
  const read = (path) => kit.read(path);
  const save = async (id) => {
    await form(id).locator("button[type=submit]").click();
    await page.waitForFunction((which) => !/Saving/.test(document.querySelector(`form#${which} .save-state`)?.textContent ?? "Saving"), id, { timeout: 30000 });
    await kit.wait(150);
  };
  const saved = (name, id) => expect(name, () => state(id), (text) => /The website shows this/.test(text));
  let before = "";

  await step("the page starts with nothing to save", async () => {
    await kit.signIn();
    await kit.go("/admin/school");
    for (const id of ["contact", "people", "results"]) await saved(`${id}: nothing to save yet`, id);
    const found = await violations(page);
    check("the School page of the panel has no accessibility violations", found.length === 0, found.join("; "));
  });

  await step("a phone number and the office hours", async () => {
    const contact = form("contact");
    const phone = contact.getByLabel("Admissions phone");
    before = await phone.inputValue();
    await phone.fill("91500 97");
    await expect("typing marks it unsaved", () => state("contact"), (text) => /Not saved yet/.test(text));
    check("a half-typed number is not read back", (await contact.locator(".as-read").count()) === 0);
    await save("contact");
    await expect("a short number is refused", () => errors("contact"), (text) => /10 digits/.test(text));
    check("and the bar says so", /needs a look/.test(await contact.locator(".save-problem").innerText()));
    await phone.fill("9150097111");
    await contact.getByLabel("To", { exact: true }).fill("08:00");
    await save("contact");
    await expect("closing before opening is refused", () => errors("contact"), (text) => /close later than it opens/.test(text));
    await contact.getByLabel("To", { exact: true }).fill("16:15");
    await contact.locator(".pick", { hasText: "Monday to Friday" }).click();
    await contact.locator(".form-add").click();
    await contact.getByLabel("School office, number 4").fill("0427 2345678");
    await contact.getByLabel("Email for job applications").fill("jobs@example.com");
    await save("contact");
    await saved("contact details are saved", "contact");
    let seen = await read("/contact");
    check("the contact page has the new number", seen.includes("+91 91500 97111") && seen.includes("+91 91500 97980"), seen.slice(0, 700));
    check("the new hours", /4\.15 pm/.test(seen) && /Monday to Friday/.test(seen), seen.slice(0, 900));
    check("and the fourth office number", /2345678|234 5678|23456 78/.test(seen), seen.slice(0, 1200));
    const links = await parent.locator('a[href^="tel:"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    check("every phone link on the page has changed", links.length > 0 && links.every((href) => !href.includes("9150097980")), links);
    check("the careers page has the new address", (await read("/careers")).includes("jobs@example.com"));
    await phone.fill(before);
    await contact.getByLabel("To", { exact: true }).fill("17:30");
    await contact.locator(".pick", { hasText: "Monday to Saturday" }).click();
    await contact.getByLabel("School office, number 4").fill("");
    await contact.getByLabel("Email for job applications").fill("careers@arisesalem.com");
    await save("contact");
    seen = await read("/contact");
    check("and back again", seen.includes("91500 97980") && /5\.30 pm/.test(seen), seen.slice(0, 500));
    await expect("an emptied number is gone", () => contact.getByLabel(/School office, number/).count(), (count) => count === 3);
  });

  await step("the people who lead the school", async () => {
    const people = form("people");
    const person = (index) => people.locator(".person").nth(index);
    const names = () => people.locator(".person").evaluateAll((all) => all.map((one) => one.querySelector("input")?.value ?? ""));
    const shownNames = async () => {
      await parent.goto(`${base}/about`, { waitUntil: "load" });
      return parent.locator(".portrait h3").allTextContents();
    };
    const first = await names();
    const face = `${folder}/face.jpg`;
    await writeFile(
      face,
      await sharp({ create: { width: 900, height: 1200, channels: 3, background: "#7a94b8" } })
        .composite([{ input: Buffer.from('<svg width="900" height="1200"><circle cx="450" cy="420" r="190" fill="#fff"/><rect x="170" y="700" width="560" height="500" fill="#0e1f38"/></svg>') }])
        .jpeg()
        .toBuffer(),
    );
    await person(1).locator("button", { hasText: "Add photo" }).click();
    await page.locator("dialog.picker").waitFor();
    check("a portrait can only be uploaded", (await page.locator(".picker-photos").count()) === 0);
    await page.locator("#picker-file").setInputFiles(face);
    await page.locator("dialog.picker").waitFor({ state: "detached", timeout: 30000 });
    await expect("the photograph is on the card", () => person(1).locator("img").count(), (count) => count === 1);
    await parent.goto(`${base}/about`, { waitUntil: "load" });
    check("and not on the website before saving", (await parent.locator(".portrait img").count()) === 0);
    await person(1).locator("button", { hasText: "Earlier" }).click();
    await expect("a person moves up the list", names, (all) => JSON.stringify(all) === JSON.stringify([first[1], first[0], first[2], first[3]]));
    await people.locator("button", { hasText: "Add a person" }).click();
    await save("people");
    await expect("a new person needs a name", () => errors("people"), (text) => /Give this person a name/.test(text));
    await person(4).getByLabel("Name").fill("Test Person");
    await save("people");
    await expect("and a role", () => errors("people"), (text) => /role/.test(text));
    await person(4).getByLabel("Role").fill("Vice Principal");
    await save("people");
    await saved("people are saved", "people");
    const shown = await shownNames();
    check("the About page has the new order and person", JSON.stringify(shown) === JSON.stringify([first[1], first[0], first[2], first[3], "Test Person"]), shown);
    await parent.locator(".portrait").first().scrollIntoViewIfNeeded();
    await expect("with the photograph", () => parent.evaluate(() => document.querySelector(".portrait img")?.naturalWidth ?? 0), (width) => width > 0);
    const src = await parent.locator(".portrait img").first().getAttribute("src");
    await person(4).locator("button", { hasText: "Remove" }).click();
    await expect("a person is taken off the list", () => people.locator(".person").count(), (count) => count === 4);
    await page.locator(".said button", { hasText: "Undo" }).click();
    await expect("and Undo brings them back", () => people.locator(".person").count(), (count) => count === 5);
    await person(4).locator("button", { hasText: "Remove" }).first().click();
    await person(0).locator("button", { hasText: "Remove photo" }).click();
    await person(0).locator("button", { hasText: "Later" }).click();
    await save("people");
    check("back to the first four, without the photograph", JSON.stringify(await shownNames()) === JSON.stringify(first) && (await parent.locator(".portrait img").count()) === 0);
    await expect("a photograph no longer used is cleared away", () => fetch(new URL(src, base)).then((answer) => answer.status), (status) => status === 404);
  });

  await step("the board results", async () => {
    const results = form("results");
    const rows = () => results.locator(".exam-year").count();
    const count = await rows();
    const addButton = results.getByRole("button", { name: /^Add March \d{4}$/ });
    const year = plain(await addButton.innerText()).replace("Add ", "");
    await addButton.click();
    await expect("a row for each examination", rows, (now) => now === count + 2);
    const row = (exam) => results.getByRole("group", { name: `${exam}, ${year}` });
    await row("Class 10").getByLabel("Registered").fill("40");
    await row("Class 10").getByLabel("Passed").fill("41");
    await row("Class 12").getByLabel("Registered").fill("25");
    await save("results");
    await expect("impossible numbers are refused", () => errors("results"), (text) => /more passed than registered/.test(text) && /give both numbers/.test(text));
    await row("Class 10").getByLabel("Passed").fill("39");
    await expect("the percentage works itself out", () => row("Class 10").locator(".exam-percent").innerText(), (text) => /9[78]/.test(text));
    await row("Class 12").getByLabel("Passed").fill("25");
    await save("results");
    await saved("the results are saved", "results");
    let seen = await read("/about");
    check("they are on the About page", seen.includes(`Class 10, ${year}`) && /39 of 40 students passed/.test(seen), seen.match(/Class 1[02], March 20\d\d.{0,40}/g));
    for (const exam of ["Class 10", "Class 12"]) await row(exam).locator("button", { hasText: "Remove" }).click();
    await save("results");
    seen = await read("/about");
    check("and can be taken out again", !seen.includes(year), seen.match(/Class 1[02], March 20\d\d.{0,40}/g));
  });

  await step("what is connected", async () => {
    const connections = await page.locator("#connections").innerText();
    check("connections are told plainly", /On\s+The enquiry book/.test(connections) && /Not set up/.test(connections), connections.slice(0, 400));
    check("no test button while nothing is connected", (await page.locator(".test-send").count()) === 0);
    await form("contact").getByLabel("Admissions phone").fill("91500 97111");
    let asked = false;
    page.once("dialog", (dialog) => {
      asked = dialog.type() === "beforeunload";
      void dialog.accept();
    });
    await page.reload({ waitUntil: "networkidle" });
    check("leaving with something unsaved asks first", asked);
    check("the page fits the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
    check("a stranger is sent to the sign-in", (await fetch(`${base}/admin/school`, { redirect: "manual" })).status >= 300);
  });
}
