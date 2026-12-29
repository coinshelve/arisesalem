/**
 * Writes a blog post the way the office would: by typing and pasting, with photographs from the
 * website and from a phone, then publishes it, changes it, holds it for a later day and deletes it.
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { dayFrom, plain, tooWide, violations } from "./kit.mjs";

/** A photograph as a phone would give it: large, with where it was taken written inside. */
const phonePhoto = () =>
  sharp({ create: { width: 3000, height: 2000, channels: 3, background: "#2f7d4a" } })
    .composite([{ input: Buffer.from('<svg width="3000" height="2000"><rect x="300" y="300" width="900" height="1200" fill="#fec200"/><rect x="1500" y="500" width="1200" height="900" fill="#134a8b"/></svg>') }])
    .withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitude: "11/1 39/1 0/1", GPSLatitudeRef: "N" } })
    .jpeg()
    .toBuffer();

export default async function blog(kit) {
  const { page, parent, check, expect, step, base, folder } = kit;
  const photo = `${folder}/phone-photo.jpg`;
  await writeFile(photo, await phonePhoto());
  page.on("dialog", (dialog) => void dialog.accept());

  const boxes = () => page.locator("[data-piece]");
  const texts = () => boxes().evaluateAll((all) => all.map((one) => `${one.parentElement.className.replace("grow-box ", "").replace("post-words post-first", "first").replace("post-", "")}:${one.value}`));
  const pieces = (name, wanted) => expect(name, async () => JSON.stringify(await texts()), (seen) => seen === JSON.stringify(wanted));
  const state = () => page.locator(".save-state").innerText().then(plain);
  const publish = () => page.locator(".save-buttons .btn-green").click();
  const title = () => page.locator(".post-title textarea");
  let link = "";

  await step("writing by typing and pasting", async () => {
    await kit.signIn();
    await kit.go("/admin/blog/new");
    check("a new post has an address of its own", /\/admin\/blog\/[a-z0-9-]+$/.test(page.url()), page.url());
    await title().fill("Sports Day at the school ground");
    await boxes().first().click();
    await page.keyboard.type("The whole school met on the ground.");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Four houses, one cup.");
    await expect("Enter starts a new paragraph", () => texts().then((all) => all.length), (count) => count === 2);
    await page.keyboard.press("Enter");
    await page.keyboard.type("## The relay");
    await page.keyboard.press("Enter");
    await page.keyboard.type("- Blue house");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Green house");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Thank you to every parent who came.");
    await pieces("headings and lists come by typing", ["first:The whole school met on the ground.", "words:Four houses, one cup.", "heading:The relay", "item:Blue house", "item:Green house", "words:Thank you to every parent who came."]);
    await boxes().nth(5).evaluate((box) => box.setSelectionRange(0, 0));
    await page.keyboard.press("Backspace");
    await expect("Backspace at the start joins two pieces", () => texts(), (all) => all[4] === "item:Green houseThank you to every parent who came.");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Backspace");
    await expect("and Enter parts them again", () => texts(), (all) => all[5] === "words:Thank you to every parent who came.");
    await boxes().nth(5).evaluate((box) => box.setSelectionRange(0, 9));
    await page.keyboard.press("ControlOrMeta+b");
    await expect("words can be made bold", () => texts(), (all) => all[5].includes("*Thank you*"));
    await boxes().nth(1).click();
    await boxes().nth(1).evaluate((box) => box.setSelectionRange(box.value.length, box.value.length));
    await page.evaluate(() => {
      const data = new DataTransfer();
      data.setData("text/plain", "Pasted one.\n\nPasted two:\n- first\n- second\n\nPasted three. See https://arisesalem.com/blog");
      document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await expect("a pasted message becomes paragraphs and lists", () => texts(), (all) => all.length >= 10 && all.some((one) => one === "item:second"));
  });

  await step("photographs", async () => {
    await page.locator(".cover-add").click();
    await expect("the photo picker opens", () => page.locator("dialog.picker").isVisible());
    await page.locator(".picker input[type=search]").fill("chess");
    await expect("a photograph on the website is found by what it shows", () => page.locator(".picker-photos button").count(), (count) => count > 0 && count < 20);
    await page.locator(".picker-photos button").first().click();
    await expect("and becomes the cover", () => page.locator(".post-cover img").count(), (count) => count === 1);
    await page.locator(".add-pieces button", { hasText: "Add photos" }).click();
    await page.locator("#picker-file").setInputFiles([photo, photo]);
    await page.locator("dialog.picker").waitFor({ state: "detached", timeout: 30000 });
    await expect("two photographs come from the phone", () => page.locator(".piece[data-kind=photo]").count(), (count) => count === 2);
    await publish();
    await expect("it will not go out before each photograph says what it shows", () => page.locator(".shown-in .error").count(), (count) => count === 2);
    for (const box of await page.locator(".shown-in input").all()) await box.fill("Runners at the start line");
    await page.locator(".post-caption textarea").first().fill("The start of the 100 metres.");
    const found = await violations(page);
    check("the writing page has no accessibility violations", found.length === 0, found.join("; "));
    check("and fits the screen", (await tooWide(page)) === 0, `${await tooWide(page)}px`);
  });

  await step("nothing typed is lost", async () => {
    await kit.wait(800);
    await page.reload({ waitUntil: "networkidle" });
    await expect("a closed window costs nothing", async () => [await title().inputValue(), await page.locator(".piece[data-kind=photo] img").count()].join(), (seen) => seen === "Sports Day at the school ground,2");
    const other = await kit.office.newPage();
    await other.goto(`${base}/admin/blog`, { waitUntil: "networkidle" });
    check("the list shows what was never saved", (await other.locator(".unfinished a").count()) >= 1);
    await other.close();
  });

  await step("publishing", async () => {
    await publish();
    const stopped = () => page.locator(".error:visible, .save-problem:visible, .said p").allTextContents();
    await page.locator(".done").waitFor({ timeout: 20000 }).catch(async () => {
      throw new Error(`not published. The page says: ${(await stopped()).join(" | ") || "nothing"} (${await state()})`);
    });
    await expect("it is published", state, (seen) => /on the website/i.test(seen));
    link = await page.locator(".done a", { hasText: "Open the post" }).getAttribute("href");
    const message = decodeURIComponent((await page.locator(".done a", { hasText: "WhatsApp" }).getAttribute("href")) ?? "");
    check("the message to send on WhatsApp carries the link", message.includes(link), message);
    const answer = await parent.goto(base + link, { waitUntil: "networkidle" });
    check("parents can read it", answer.status() === 200 && (await parent.locator("h1").innerText()).includes("Sports Day"), link);
    const shown = await parent.locator(".post-photo img").evaluateAll(async (all) => {
      for (const image of all) image.loading = "eager";
      await Promise.all(all.map((image) => image.decode().catch(() => {})));
      return all.map((image) => image.naturalWidth > 0);
    });
    check("with its photographs", shown.length === 2 && shown.every(Boolean), shown);
    const stored = await parent.locator(".post-photo img").first().getAttribute("src");
    const bytes = await (await fetch(new URL(stored, base))).arrayBuffer();
    const kept = await sharp(Buffer.from(bytes)).metadata();
    check("made smaller, with where it was taken removed", kept.width <= 2000 && !kept.exif, { width: kept.width, exif: Boolean(kept.exif), stored });
    check("and a picture for shared links", Boolean(await parent.locator('meta[property="og:image"]').getAttribute("content")));
    check("the post is on the blog", (await kit.read("/blog")).includes("Sports Day at the school ground"));
  });

  await step("changing a post that is up", async () => {
    await title().fill("Sports Day this year");
    await expect("changes are said to be off the website still", state, (seen) => /not on the website/i.test(seen));
    await kit.wait(800);
    await page.reload({ waitUntil: "networkidle" });
    await expect("unsaved changes to a live post are offered back", () => page.locator(".write-note").count(), (count) => count === 1);
    await page.locator(".write-note .btn-blue").click();
    await expect("and brought back", () => title().inputValue(), (value) => value === "Sports Day this year");
    await publish();
    await expect("the change is live at the same address", async () => {
      await parent.goto(base + link, { waitUntil: "load" });
      return parent.locator("h1").innerText();
    }, (seen) => seen.includes("Sports Day this year"));
  });

  await step("moving a piece, and holding the post for a later day", async () => {
    await page.locator(".piece-open").nth(1).click();
    const before = await texts();
    await page.locator(".piece-choices button", { hasText: "Move up" }).click();
    await expect("a piece moves up", () => texts(), (after) => after[0].slice(after[0].indexOf(":")) === before[1].slice(before[1].indexOf(":")));
    await page.locator(".piece-open").nth(0).click();
    await page.keyboard.press("Escape");
    await expect("Escape closes the menu of a piece", () => page.locator(".piece-choices").count(), (count) => count === 0);
    await page.locator("#write-day").fill(dayFrom(9));
    await publish();
    await expect("a later day waits", state, (seen) => /appears on/i.test(seen));
    await expect("and is not public yet", () => parent.goto(base + link).then((answer) => answer.status()), (status) => status === 404);
  });

  await step("taking it off and deleting it", async () => {
    await page.locator(".write-end button", { hasText: "Take it off" }).click();
    await expect("back to a draft", state, (seen) => /draft/i.test(seen));
    await page.locator(".call-delete").click();
    await page.locator(".call-sure button", { hasText: "Yes, delete" }).click();
    await page.waitForURL(/\/admin\/blog$/);
    await expect("deleted", () => page.locator("main").innerText(), (seen) => !seen.includes("Sports Day this year"));
    await expect("and nothing is left behind on the device", () => page.evaluate(() => Object.keys(localStorage).filter((name) => name.startsWith("arise-post-")).length), (count) => count === 0);
  });
}
