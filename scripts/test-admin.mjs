/**
 * Tests the admin panel from end to end, and every way a parent's request reaches the school.
 *
 *   npm run test:admin                      (every part, at desktop and at phone width)
 *   npm run test:admin -- blog calendar     (only these parts)
 *
 * Nothing needs to be running first, and nothing real is read, changed or sent. A copy of the
 * site is built in test-output/admin-panel/, and each part is served from a copy of that build
 * with its own made-up data. The email service, the Google Sheet and WhatsApp are stand-ins on
 * this machine, and settings in the shell that name a real store or service are left out.
 *
 * One part for each thing the office does: scripts/admin/<part>.mjs.
 */
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { constants } from "node:fs";
import { cp, lstat, mkdir, rm, symlink, unlink, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import path from "node:path";
import { openPanel } from "./admin/kit.mjs";
import { launch } from "./browser.mjs";

const all = ["desk", "blog", "notices", "admissions", "calendar", "school", "delivery"];
const asked = process.argv.slice(2);
const unknown = asked.filter((name) => !all.includes(name));
if (unknown.length) throw new Error(`No such part: ${unknown.join(", ")}. The parts are ${all.join(", ")}.`);
const parts = asked.length ? asked : all;
const widths = [1440, 390];
const atOnce = 4;

const root = path.resolve(import.meta.dirname, "..");
const work = path.join(root, "test-output", "admin-panel");
const built = path.join(work, "site");
const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const password = `test-${randomBytes(9).toString("base64url")}`;

/** The shell's own settings, without anything that could point the copy at a real store or service. */
const clean = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !/^(ADMIN_|BLOB_|CAMPAIGN_|ENQUIRY_|NEXT_PUBLIC_|RESEND_|SITE_|VERCEL|WHATSAPP_|PORT$)/.test(name)),
);
clean.NEXT_TELEMETRY_DISABLED = "1";

/**
 * Removes a copy. Its public folder is a link to the real one, and the link is taken away first,
 * so that nothing can ever be removed through it.
 */
const places = [built];
async function clear() {
  for (const place of places) {
    const link = path.join(place, "public");
    if (await lstat(link).then((found) => found.isSymbolicLink(), () => false)) await unlink(link);
  }
  await rm(work, { recursive: true, force: true });
}
const linkPublic = (place) => symlink(path.join(root, "public"), path.join(place, "public"), "junction");

async function build() {
  await mkdir(built, { recursive: true });
  for (const name of ["src", "next.config.ts", "package.json", "tsconfig.json", "postcss.config.mjs", "next-env.d.ts"]) {
    await cp(path.join(root, name), path.join(built, name), { recursive: true });
  }
  await linkPublic(built);
  const run = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: built,
    env: { ...clean, ADMIN_PASSWORD: password, SITE_DATA_DIR: path.join(work, "build-data") },
    encoding: "utf8",
  });
  if (run.status !== 0) throw new Error(`The copy did not build:\n${`${run.stdout}\n${run.stderr}`.slice(-4000)}`);
}

const freePort = () =>
  new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject).listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

const running = new Set();
process.on("exit", () => running.forEach((child) => child.kill()));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));

/** A server of its own on a copy of the build. */
async function serve(name, env) {
  const place = path.join(work, name);
  places.push(place);
  await mkdir(place, { recursive: true });
  const cache = path.join(built, ".next", "cache");
  await cp(path.join(built, ".next"), path.join(place, ".next"), { recursive: true, mode: constants.COPYFILE_FICLONE, filter: (from) => from !== cache });
  for (const file of ["next.config.ts", "package.json"]) await cp(path.join(built, file), path.join(place, file));
  await linkPublic(place);
  const port = await freePort();
  const child = spawn(process.execPath, [nextBin, "start", "-p", String(port)], { cwd: place, env, stdio: ["ignore", "pipe", "pipe"] });
  running.add(child);
  let log = "";
  child.stdout.on("data", (chunk) => (log += chunk));
  child.stderr.on("data", (chunk) => (log += chunk));
  const base = `http://localhost:${port}`;
  for (let attempt = 0; ; attempt += 1) {
    if (await fetch(`${base}/robots.txt`).then((answer) => answer.ok, () => false)) break;
    if (attempt > 300 || child.exitCode !== null) throw new Error(`A test server did not start:\n${log.slice(-2000)}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return {
    base,
    log: () => log,
    stop: () => {
      running.delete(child);
      child.kill();
    },
  };
}

async function runPart(browser, part, width) {
  const tests = await import(`./admin/${part}.mjs`);
  const folder = path.join(work, `${part}-${width}-files`);
  const data = path.join(folder, "data");
  const results = [];
  const report = (name, ok, detail) => results.push({ part, width, name, ok, detail });
  const servers = [];
  let services = null;
  let kit = null;
  try {
    await mkdir(data, { recursive: true });
    await tests.seed?.(data, { writeFile });
    services = (await tests.services?.()) ?? null;
    const another = async (env = {}) => {
      const server = await serve(`${part}-${width}-${servers.length}`, { ...clean, ADMIN_PASSWORD: password, SITE_DATA_DIR: data, ...services?.env, ...env });
      servers.push(server);
      return server;
    };
    const server = await another();
    kit = await openPanel({ base: server.base, width, password, browser, folder, report });
    Object.assign(kit, { data, serve: another, services, logs: () => servers.map((one) => one.log()).join("") });
    await tests.default(kit);
    await kit.close();
  } catch (error) {
    report("the part ran to the end", false, String(error?.message ?? error).split("\n")[0]);
    await kit?.office.close().catch(() => {});
    await kit?.outside.close().catch(() => {});
  } finally {
    servers.forEach((server) => server.stop());
    services?.stop();
  }
  return results;
}

const started = Date.now();
const since = () => `${Math.round((Date.now() - started) / 1000)}s`;
const results = [];
await clear();
try {
  await build();
  process.stderr.write(`[${since()}] the copy is built\n`);
  const browser = await launch();
  const queue = parts.flatMap((part) => widths.map((width) => ({ part, width })));
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const own = await runPart(browser, job.part, job.width);
      results.push(...own);
      process.stderr.write(`[${since()}] ${job.part} at ${job.width}: ${own.filter((one) => one.ok).length}/${own.length}\n`);
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
  await browser.close();
} finally {
  await clear();
}

const failed = results.filter((one) => !one.ok);
await mkdir(path.join(root, "test-output"), { recursive: true });
await writeFile(path.join(root, "test-output", "report-admin.json"), JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 2));
for (const part of parts) {
  const own = results.filter((one) => one.part === part);
  console.log(`${part}: ${own.filter((one) => one.ok).length}/${own.length}`);
}
console.log(`\n${results.length - failed.length} of ${results.length} checks passed.`);
for (const one of failed) console.log(`FAIL [${one.part} at ${one.width}] ${one.name}${one.detail ? `: ${String(one.detail).slice(0, 700)}` : ""}`);
process.exitCode = failed.length ? 1 : 0;
