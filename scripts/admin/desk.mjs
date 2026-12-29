/**
 * The desk and the enquiry book: a parent sends the form on the website, and the office rings,
 * books the visit, writes a note, searches, downloads and deletes. Every name and number is made up.
 */
import { plain, tooWide, violations } from "./kit.mjs";
import { source } from "../source.mjs";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const iso = (at) => new Date(at).toISOString();

/** A book as it might stand after a week or two, written before the pages are first opened. */
function made(now, today, ahead) {
  const lead = (index, parentName, extra) => ({
    kind: "enquiry",
    via: "form",
    grade: "Grade 3",
    parentName,
    phone: `90000 0${String(1000 + index)}`,
    email: "",
    ref: "",
    page: "/admissions",
    id: `sample-${String(index).padStart(4, "0")}`,
    at: iso(now - 2 * DAY),
    again: "",
    times: 1,
    status: "called",
    answeredAt: iso(now - DAY),
    note: "",
    next: "",
    ...extra,
  });
  const fresh = { status: "new", answeredAt: "" };
  return [
    // Waiting for a first call. The one that has waited longest is due first.
    lead(1, "Sample Visit Asker", { ...fresh, at: iso(now - 6 * DAY), kind: "visit", grade: "LKG", email: "asker@example.test" }),
    lead(2, "Sample Waiting Parent", { ...fresh, at: iso(now - 2 * DAY), via: "whatsapp", times: 2, again: iso(now - DAY), ref: "meta / paid / june-lkg" }),
    lead(3, "Sample Ring Again", { status: "tried", next: today }),
    lead(4, "Sample Visiting Today", { status: "visit", kind: "visit", next: today, note: "Coming with the grandparents." }),
    lead(5, "Sample Visit Ahead", { status: "visit", next: ahead }),
    ...Array.from({ length: 24 }, (_, k) => lead(10 + k, `Sample Parent ${10 + k}`, { status: ["called", "visited", "joined", "closed"][k % 4], at: iso(now - (3 + k) * DAY) })),
    lead(40, "Sample Long Ago", { status: "closed", at: iso(now - 420 * DAY), answeredAt: iso(now - 419 * DAY) }),
  ];
}

export async function seed(folder, { writeFile }) {
  const now = Date.now();
  const day = (count) => new Date(now + 330 * 60_000 + count * DAY).toISOString().slice(0, 10);
  await writeFile(`${folder}/enquiries.json`, JSON.stringify({ leads: made(now, day(0), day(4)) }));
}

export default async function desk(kit) {
  const { page, parent, check, expect, step, base } = kit;
  const { dialled } = await source("lib/settings");

  const card = (name) => page.locator("article.call", { has: page.locator("h3", { hasText: new RegExp(`^${name}$`) }) });
  const said = () => page.locator(".said p").innerText().then(plain);
  const says = (name, words) => expect(name, said, (seen) => words.test(seen));
  const band = (name) => card(name).locator(".call-band").innerText().then(plain);
  const press = (name, label) => card(name).getByRole("button", { name: label, exact: true }).click();
  const undo = () => page.locator(".said").getByRole("button", { name: "Undo" }).click();
  const sectionOf = (name) => page.evaluate((who) => [...document.querySelectorAll(".desk-main section")].find((section) => [...section.querySelectorAll("h3")].some((h) => h.textContent === who))?.querySelector("h2")?.textContent ?? "not there", name);
  const names = () => page.locator(".book article h3").allInnerTexts();
  const headline = () => page.locator("h1").innerText().then(plain);

  await step("the panel opens only with the password", async () => {
    await kit.go("/admin/enquiries");
    check("a page of the panel sends a stranger to the sign-in", new URL(page.url()).pathname === "/admin/sign-in" && !(await page.content()).includes("Sample Waiting Parent"), page.url());
    const refused = await fetch(`${base}/admin/enquiries/export`, { redirect: "manual" });
    check("the Excel copy is not given to a stranger", refused.status === 303, String(refused.status));
    const stored = await fetch(`${base}/admin`);
    check("the panel is kept out of search and out of stored copies", /noindex/.test(stored.headers.get("x-robots-tag") ?? "") && /no-store/.test(stored.headers.get("cache-control") ?? "") && !stored.headers.get("set-cookie"), `${stored.status} ${stored.headers.get("cache-control")}`);
    await page.locator("#admin-password").fill("not-the-password-0000");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect("a wrong password is told so", () => page.locator("body").innerText(), (seen) => /not the password/i.test(seen));
    check("and sets no cookie", (await kit.office.cookies()).length === 0);
    await kit.signIn();
    const [cookie, ...more] = await kit.office.cookies(`${base}/admin`);
    check("signing in sets one cookie, readable by the server alone and sent to the panel alone", cookie?.name === "arise_admin" && more.length === 0 && cookie.httpOnly && cookie.sameSite === "Strict" && cookie.path === "/admin" && (await kit.office.cookies(`${base}/admissions`)).length === 0, cookie && { ...cookie, value: "" });
  });

  await step("the desk puts the right parents first", async () => {
    await kit.go("/admin");
    check("the heading counts who has waited too long", /^Two parents have waited longer than an hour/.test(await headline()), await headline());
    const order = await page.locator("section[aria-labelledby=waiting-title] h3").allInnerTexts();
    check("the one waiting longest is first", order.join() === "Sample Visit Asker,Sample Waiting Parent", order);
    check("the clock says how late", /^Late by/.test(await band("Sample Waiting Parent")), await band("Sample Waiting Parent"));
    check("who is to be rung again, and who is visiting", (await sectionOf("Sample Ring Again")) === "Ring again today" && (await sectionOf("Sample Visiting Today")) === "Visiting today" && (await sectionOf("Sample Visit Ahead")) === "not there", [await sectionOf("Sample Ring Again"), await sectionOf("Sample Visiting Today")]);
    const lead = card("Sample Waiting Parent");
    const tel = await lead.locator(".call-reach a.btn-blue").getAttribute("href");
    const chat = decodeURIComponent((await lead.locator(".call-reach a.btn-green").getAttribute("href")) ?? "");
    check("one press calls or writes, with the message ready", tel === `tel:+${dialled("90000 01002")}` && chat.startsWith(`https://wa.me/${dialled("90000 01002")}?text=Hello Sample Waiting Parent, this is ARISE`), [tel, chat]);
    check("a request sent twice is one card that says so", /Chose WhatsApp at .+2 times/.test(plain(await lead.locator(".call-when").innerText())), await lead.locator(".call-when").innerText());
    check("the days ahead are listed", /Sample Visit Ahead visits/.test(await page.locator(".desk-coming").innerText()));
    check("the chart of enquiries is drawn", (await page.locator(".desk-chart").innerText()).length > 0);
    const found = await violations(page);
    check("the desk has no accessibility violations", found.length === 0, found.join("; "));
    check("the desk fits the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
  });

  await step("a request from the website is on the desk at once", async () => {
    await parent.goto(`${base}/admissions/enquiry`, { waitUntil: "load" });
    await parent.locator("#enquiry-grade").selectOption("LKG");
    await parent.getByLabel("Parent's name").fill("Sample New Parent");
    await parent.getByLabel("Phone number").fill("90000 02000");
    await parent.getByRole("button", { name: /^Submit/ }).click();
    await expect("the parent is thanked", () => parent.locator("[data-result]").innerText().then(plain), (seen) => seen.includes("Thanks, we'll call you within 1 hour"), 20000);
    await kit.go("/admin");
    check("and the office has the parent, with the hour counting", (await card("Sample New Parent").count()) === 1 && !/^Late by/.test(await band("Sample New Parent")), await headline());
  });

  await step("no answer", async () => {
    await press("Sample New Parent", "No answer");
    await says("it says what was done", /^Sample New Parent: no answer\. On today's list to ring again\.$/);
    await expect("and moves to ring again", () => sectionOf("Sample New Parent"), (seen) => seen === "Ring again today");
    await undo();
    await says("undo says so", /put back as before/);
    await expect("and puts the parent back", () => sectionOf("Sample New Parent"), (seen) => seen === "Ring these first");
    await press("Sample New Parent", "No answer");
    await expect("tried again", () => sectionOf("Sample New Parent"), (seen) => seen === "Ring again today");
    await press("Sample New Parent", "Still no answer");
    await says("the second time it moves to the next working day", /still no answer\. Moved to \w+day/);
    await expect("and leaves today's list", () => sectionOf("Sample New Parent"), (seen) => seen === "not there");
  });

  await step("we spoke, and a visit is booked", async () => {
    await press("Sample Waiting Parent", "We spoke");
    await says("a call that was answered", /^Sample Waiting Parent: called\.$/);
    await expect("leaves the waiting list", () => sectionOf("Sample Waiting Parent"), (seen) => seen === "not there");
    await press("Sample Visit Asker", "Visit booked");
    const form = card("Sample Visit Asker").locator(".call-book");
    check("asks which day", (await form.getByRole("button", { name: "Save the visit" }).isDisabled()) && (await form.getByLabel("Which day are they coming?").count()) === 1);
    const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
    await form.getByLabel("Which day are they coming?").fill(today);
    await form.getByRole("button", { name: "Save the visit" }).click();
    await says("the visit is saved", /^Sample Visit Asker: visit booked for \w+day, /);
    await expect("and stands under today's visits", () => sectionOf("Sample Visit Asker"), (seen) => seen === "Visiting today");
    await press("Sample Visit Asker", "They came");
    await says("then that they came", /^Sample Visit Asker: visited\.$/);
    await expect("which clears the desk of it", () => sectionOf("Sample Visit Asker"), (seen) => seen === "not there");
  });

  await step("a note and the day to ring again", async () => {
    const lead = card("Sample Visiting Today");
    await lead.getByRole("button", { name: /^Notes and details/ }).click();
    check("the details say where the parent came from", /Email\s*Not given/.test(plain(await lead.locator(".call-facts").innerText())), await lead.locator(".call-facts").innerText());
    check("nothing to save yet", await lead.getByRole("button", { name: "Save notes" }).isDisabled());
    await lead.getByLabel("Notes for the office").fill("Asked about the bus.\nBringing both children.");
    await lead.getByRole("button", { name: "Save notes" }).click();
    await says("the note is saved", /notes saved/);
    await kit.go("/admin");
    check("and is still there after a reload", /Asked about the bus/.test(await card("Sample Visiting Today").locator(".call-note").innerText()));
  });

  await step("the whole book: stages, pages and the search", async () => {
    await kit.go("/admin/enquiries");
    const counts = await page.locator(".stages a").evaluateAll((all) => Object.fromEntries(all.map((a) => [a.dataset.status, Number(a.querySelector("strong").textContent)])));
    const total = Object.entries(counts).filter(([status]) => status !== "all").reduce((sum, [, count]) => sum + count, 0);
    check("every parent is in one stage", counts.all === 31 && total === 31, counts);
    check("25 to a page", (await names()).length === 25 && /Page 1 of 2/.test(await page.locator(".pages").innerText()), (await names()).length);
    await page.locator(".pages").getByRole("link", { name: "Older" }).click();
    await expect("the rest on the next", () => names().then((all) => all.length), (count) => count === 6);
    await page.locator('.stages a[data-status="joined"]').click();
    await expect("one stage on its own", () => page.locator(".book article .call-band").allInnerTexts(), (all) => Array.isArray(all) && all.length === counts.joined && all.every((text) => /^Registered/.test(text)));
    for (const [wanted, name] of [["waiting parent", "Sample Waiting Parent"], ["bringing both", "Sample Visiting Today"], ["01005", "Sample Visit Ahead"], ["+91 90000 02000", "Sample New Parent"], ["june-lkg", "Sample Waiting Parent"]]) {
      await kit.go("/admin/enquiries");
      await page.locator("#find").fill(wanted);
      await page.locator("#find").press("Enter");
      await expect(`the search finds "${wanted}"`, () => names(), (all) => Array.isArray(all) && all.join() === name);
    }
    await kit.go("/admin/enquiries?q=nobody%20at%20all");
    check("and says when nobody matches", /Nobody here matches/.test(await page.locator(".desk-clear").innerText()));
  });

  await step("the copy for Excel", async () => {
    await kit.go("/admin/enquiries");
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download for Excel" }).click()]);
    const chunks = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk);
    const text = Buffer.concat(chunks).toString("utf8");
    const rows = text.trim().split("\r\n");
    check("one row for each parent, under headings", /^arise-enquiries-\d{4}-\d{2}-\d{2}\.csv$/.test(file.suggestedFilename()) && rows.length === 32 && rows[0].startsWith('"Received","Request","Grade","Parent","Phone"'), [file.suggestedFilename(), rows.length, rows[0]]);
    // The mark at the very start is what tells Excel the file holds more than plain English.
    check("so that Excel reads every letter", text.charCodeAt(0) === 0xfeff, text.charCodeAt(0));
    check("with the notes and how it was sent", text.includes('"Asked about the bus. / Bringing both children."') && /"Sample Waiting Parent"[^\n]*"WhatsApp button","2"/.test(text), rows.find((row) => row.includes("Sample Visiting")));
  });

  await step("deleting", async () => {
    await kit.go("/admin/enquiries?q=ring%20again");
    const lead = card("Sample Ring Again");
    await lead.getByRole("button", { name: /^Notes and details/ }).click();
    await lead.getByRole("button", { name: "Delete this enquiry" }).click();
    await lead.getByRole("button", { name: "Keep", exact: true }).click();
    check("Keep changes nothing", (await lead.getByRole("button", { name: "Delete this enquiry" }).count()) === 1);
    await lead.getByRole("button", { name: "Delete this enquiry" }).click();
    await lead.getByRole("button", { name: "Yes, delete" }).click();
    await says("one enquiry is deleted", /^Sample Ring Again: deleted\.$/);
    await expect("and gone from the book", () => names(), (all) => Array.isArray(all) && all.length === 0);
    await kit.go("/admin/enquiries");
    await page.getByRole("button", { name: "Delete old enquiries" }).click();
    check("old ones are warned about first", /cannot be brought back/.test(await page.locator(".clear-old").innerText()));
    await page.getByRole("button", { name: "Delete 1", exact: true }).click();
    await says("finished enquiries over a year old can go", /^1 deleted\.$/);
    await expect("and only those", () => page.locator(".page-head p").innerText().then(plain), (seen) => seen.startsWith("29 parents"));
  });

  await step("a sign-in that has ended changes nothing", async () => {
    await kit.go("/admin/enquiries?q=sample%20visit%20ahead");
    const kept = await kit.office.cookies(`${base}/admin`);
    await kit.office.clearCookies();
    await press("Sample Visit Ahead", "Not joining");
    await says("the panel says the sign-in has ended", /sign-in has ended/);
    await kit.office.addCookies(kept);
    await kit.go("/admin/enquiries?q=sample%20visit%20ahead");
    check("and nothing was changed", /^Visiting on /.test(await band("Sample Visit Ahead")), await band("Sample Visit Ahead"));
    await kit.go("/admin/more");
    await page.locator("main").getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL((url) => url.pathname.endsWith("sign-in"));
    await kit.go("/admin");
    check("signing out closes the panel", new URL(page.url()).pathname === "/admin/sign-in" && (await kit.office.cookies(`${base}/admin`)).length === 0, page.url());
  });
}
