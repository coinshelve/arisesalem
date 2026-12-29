/**
 * Every way a request reaches the school: the enquiry book, the email, the Google Sheet (a
 * webhook) and the WhatsApp message to the school's own number. The last three are stand-ins on
 * this machine. A request whose name says a way is down is refused by that way, so failures can
 * be tried. Nothing is ever opened on WhatsApp: what would have opened is noted instead.
 */
import { createServer } from "node:http";
import { plain } from "./kit.mjs";
import { source } from "../source.mjs";

const SCHOOL = "90000 01111";

export async function services() {
  const received = [];
  const stub = createServer((request, response) => {
    let data = "";
    request.on("data", (chunk) => (data += chunk));
    request.on("end", () => {
      const route = request.url === "/email" ? "email" : request.url === "/hook" ? "hook" : "whatsapp";
      const down = route !== "whatsapp" && (data.includes("Both Routes Down") || data.includes(route === "email" ? "Email Route Down" : "Hook Route Down"));
      received.push({ route, url: request.url, headers: request.headers, body: JSON.parse(data || "{}") });
      response.writeHead(down ? 500 : 200, { "Content-Type": "application/json" });
      response.end("{}");
    });
  });
  await new Promise((resolve) => stub.listen(0, "127.0.0.1", resolve));
  const at = `http://127.0.0.1:${stub.address().port}`;
  return {
    env: {
      RESEND_API_KEY: "test-key",
      ENQUIRY_EMAIL_TO: "office@example.test",
      ENQUIRY_EMAIL_API: `${at}/email`,
      ENQUIRY_WEBHOOK_URL: `${at}/hook`,
      ENQUIRY_WEBHOOK_SECRET: "test-secret",
      WHATSAPP_TOKEN: "test-token",
      WHATSAPP_PHONE_ID: "111",
      WHATSAPP_TO: SCHOOL,
      WHATSAPP_API: `${at}/wa`,
    },
    received,
    stop: () => {
      stub.closeAllConnections();
      stub.close();
    },
  };
}

export default async function delivery(kit) {
  const { base, check, expect, step, page, services: stand } = kit;
  const { thanks } = await source("lib/enquiry");
  const { dialled } = await source("lib/settings");
  const got = (route, name) => stand.received.filter((one) => one.route === route && JSON.stringify(one.body).includes(name));
  const arrives = async (route, name) => {
    await expect(`${name} reaches the ${route === "hook" ? "sheet" : route}`, () => got(route, name).length, (count) => count > 0);
    return got(route, name).at(-1);
  };

  const errors = [];
  const contexts = [];
  let visitors = 0;
  /** A parent on an address of their own, so the limit on one address is not what is being tried. */
  async function parentOn(path, at = base) {
    const context = await kit.browser.newContext({ ...kit.screen, extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${(visitors += 1)}` } });
    contexts.push(context);
    await context.addInitScript(() => {
      window.__opened = [];
      window.open = (address) => {
        window.__opened.push(String(address));
        return null;
      };
    });
    const view = await context.newPage();
    view.setDefaultTimeout(20000);
    view.on("pageerror", (error) => errors.push(error.message));
    await view.goto(at + path, { waitUntil: "load" });
    return view;
  }

  // Each parent has a phone of their own: one phone asking twice for a grade is one card.
  const phones = new Map([["Test Parent", "98765 43210"]]);
  const phoneOf = (name) => phones.get(name) ?? phones.set(name, `98765 432${10 + phones.size}`).get(name);

  async function fill(view, { name, email = "" }) {
    await view.locator('button[data-way="submit"]:not([disabled])').waitFor();
    await view.locator("#enquiry-grade").selectOption("LKG");
    await view.locator("#enquiry-parentName").fill(name);
    await view.locator("#enquiry-phone").fill(phoneOf(name));
    if (email) await view.locator("#enquiry-email").fill(email);
  }

  /** Presses one of the two buttons and returns what the parent is then shown. */
  async function press(view, way = "submit") {
    await view.locator(`button[data-way="${way}"]`).click();
    const result = view.locator("[data-result]");
    await result.waitFor();
    return { view, state: () => result.getAttribute("data-result"), words: async () => plain(await result.innerText()) };
  }

  const send = async (name, { path = "/admissions/enquiry", at = base, way = "submit", email = "" } = {}) => {
    const view = await parentOn(path, at);
    await fill(view, { name, email });
    return press(view, way);
  };

  await step("Submit reaches the book, the inbox, the sheet and the school's WhatsApp", async () => {
    const sent = await send("Test Parent");
    const words = await sent.words();
    check("the parent is thanked in the school's words, with the time of the call", (await sent.state()) === "received" && words.includes(thanks) && /That is by .+\d/.test(words), words);
    const email = await arrives("email", "Test Parent");
    check(
      "the email has everything the parent filled in",
      email.headers.authorization === "Bearer test-key" &&
        email.body.to.join() === "office@example.test" &&
        email.body.subject === "Admission enquiry: LKG, Test Parent" &&
        ["Grade: LKG", "Name: Test Parent", "Phone: 98765 43210", "Sent from the ARISE website on", "The enquiry book: "].every((line) => email.body.text.includes(line)),
      email.body,
    );
    check("and nothing else is sent with it", Object.keys(email.body).sort().join() === "from,subject,text,to", Object.keys(email.body));
    const row = await arrives("hook", "Test Parent");
    check(
      "the sheet gets a row, with the shared secret",
      row.headers["x-enquiry-secret"] === "test-secret" && row.body.kind === "enquiry" && row.body.via === "form" && row.body.grade === "LKG" && row.body.source === "arisesalem website" && !("extra_field" in row.body) && !("elapsed" in row.body),
      row.body,
    );
    const message = await arrives("whatsapp", "Test Parent");
    const blanks = message.body.template?.components?.[0]?.parameters?.map((one) => one.text) ?? [];
    check(
      "the school's WhatsApp gets the approved message with its six details",
      message.url === "/wa/111/messages" &&
        message.headers.authorization === "Bearer test-token" &&
        message.body.to === dialled(SCHOOL) &&
        message.body.template.name === "website_enquiry" &&
        blanks.slice(0, 5).join("|") === "Admission enquiry|LKG|Test Parent|98765 43210|not given" &&
        /20\d\d/.test(blanks[5] ?? ""),
      message.body,
    );
  });

  await step("a visit asked for from an advertisement, in the pop-up", async () => {
    const view = await parentOn("/admissions?utm_source=meta&utm_medium=paid&utm_campaign=june-lkg");
    await view.evaluate(() => {
      window.dataLayer = [];
      window.__steps = [];
      window.addEventListener("arise:step", (event) => window.__steps.push(event.detail.step));
    });
    await view.locator(".adm-hero").getByRole("link", { name: "Schedule a visit" }).click();
    await view.locator("dialog.enquiry-dialog[open] form.flow").waitFor();
    await fill(view, { name: "Visiting Parent", email: "parent@example.test" });
    const sent = await press(view);
    check("thanked in the pop-up, on the same page", (await sent.state()) === "received" && view.url().includes("/admissions?"), view.url());
    const forward = decodeURIComponent((await view.getByRole("link", { name: /Send it on WhatsApp too/ }).getAttribute("href")).split("?text=")[1] ?? "");
    check(
      "and can send the same details on WhatsApp too",
      ["I would like to visit ARISE", "Name: Visiting Parent", "Email: parent@example.test", "Ref: meta / paid / june-lkg"].every((line) => forward.includes(line)),
      forward,
    );
    const email = await arrives("email", "Visiting Parent");
    check(
      "a reply to the email goes to the parent, and the advertisement is named",
      email.body.subject === "Campus visit: LKG, Visiting Parent" && email.body.reply_to === "parent@example.test" && email.body.text.includes("Ref: meta / paid / june-lkg"),
      email.body,
    );
    const row = await arrives("hook", "Visiting Parent");
    check("so does the sheet", row.body.kind === "visit" && row.body.ref === "meta / paid / june-lkg", row.body);
    const noted = await view.evaluate(() => ({ steps: window.__steps, layer: window.dataLayer.map((entry) => entry.event) }));
    check("and the step is announced for analytics tags", noted.steps.includes("enquiry_sent") && noted.layer.includes("enquiry_sent"), noted);
  });

  await step("the WhatsApp button", async () => {
    const sent = await send("Whatsapp Parent", { way: "whatsapp" });
    const opened = await sent.view.evaluate(() => window.__opened);
    check(
      "WhatsApp is opened once, with every detail written",
      opened.length === 1 && opened[0].startsWith("https://wa.me/") && decodeURIComponent(opened[0]).includes("Name: Whatsapp Parent") && decodeURIComponent(opened[0]).includes(`Phone: ${phoneOf("Whatsapp Parent")}`),
      opened,
    );
    await expect("and the school has its own copy before anything is sent there", sent.state, (state) => state === "opened-received");
    const email = await arrives("email", "Whatsapp Parent");
    check("the email says the parent chose WhatsApp", email.body.text.includes("Send on WhatsApp"), email.body.text);
    const row = await arrives("hook", "Whatsapp Parent");
    await kit.wait(500);
    check("no second message goes to the school's own WhatsApp", row.body.via === "whatsapp" && got("whatsapp", "Whatsapp Parent").length === 0, got("whatsapp", "Whatsapp Parent"));
  });

  await step("one way down", async () => {
    const sent = await send("Email Route Down");
    check("the parent is still thanked: the book has it", (await sent.state()) === "received", await sent.words());
    await arrives("hook", "Email Route Down");
    await expect("the failure is logged", () => kit.logs(), (log) => /Enquiry not delivered by email: the email service answered 500/.test(log));
    check("with nothing about the parent", !/Email Route Down|98765|43210|@example/.test(kit.logs()), kit.logs().slice(-600));
  });

  await step("the office sees them all", async () => {
    await kit.signIn();
    await kit.go("/admin");
    for (const name of ["Test Parent", "Visiting Parent", "Whatsapp Parent", "Email Route Down"]) {
      await expect(`${name} is waiting for a call`, () => page.locator("article.call h3", { hasText: name }).count(), (count) => count === 1);
    }
  });

  await step("the same parent sending again", async () => {
    await (await send("Test Parent")).words();
    await kit.go("/admin");
    const card = page.locator("article.call", { has: page.locator("h3", { hasText: "Test Parent" }) });
    await expect("is one card, not two", async () => `${await card.count()} ${plain(await card.first().locator(".call-when").innerText())}`, (seen) => /^1 .*2 times/.test(seen));
  });

  await step("the test button on the School page", async () => {
    await kit.go("/admin/school");
    await page.getByRole("button", { name: "Send a test enquiry" }).click();
    await expect("each way says it was accepted", () => page.locator(".test-send li[data-ok]").count(), (count) => count === 3);
    check("and each got the marked test", ["email", "hook", "whatsapp"].every((route) => got(route, "Test from the admin panel").length === 1));
  });

  await step("without the enquiry book, a parent is thanked only if the inbox or the sheet accepted", async () => {
    const bare = await kit.serve({ ADMIN_PASSWORD: "" });
    const refused = await send("Both Routes Down", { at: bare.base });
    const words = await refused.words();
    check("both down: the parent is told it was not sent", (await refused.state()) === "failed" && words.includes("Your details were not sent") && !words.includes(thanks), words);
    check("although WhatsApp accepted its message, which never counts on its own", got("whatsapp", "Both Routes Down").length === 1);
    const form = refused.view;
    check("what was typed is still there to try again", (await form.locator("#enquiry-parentName").inputValue()) === "Both Routes Down");
    const pressed = await send("Both Routes Down", { at: bare.base, way: "whatsapp" });
    await expect("the WhatsApp button still opens WhatsApp", () => pressed.view.evaluate(() => window.__opened.length), (count) => count === 1);
    await expect("both tries reach the stand-ins", () => got("hook", "Both Routes Down").length, (count) => count === 2);
    await kit.wait(800);
    check("and the school is not said to have it", (await pressed.state()) === "opened" && !(await pressed.words()).includes(thanks), await pressed.words());
    for (const name of ["Email Route Down", "Hook Route Down"]) {
      const sent = await send(name, { at: bare.base });
      check(`${name}: the other one took it, so the parent is thanked`, (await sent.state()) === "received", await sent.words());
    }
  });

  check("no script errors on the parents' pages", errors.length === 0, errors);
  await Promise.all(contexts.map((context) => context.close()));
}
