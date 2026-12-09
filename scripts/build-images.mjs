/**
 * Builds responsive photographs, social sharing images and icons.
 *
 * Input:  source-media/<id>.jpg|png (masters, not committed) and src/content/photos.json
 * Output: public/media/<id>-<width>.<hash>.avif|webp, public/brand/, src/app icons,
 *         src/content/media-manifest.json
 *
 * Incremental: a photo whose output files already exist is left alone, and a photo
 * with no master on this machine keeps its committed files.
 */
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = process.env.SOURCE_MEDIA ?? path.join(root, "source-media");
const mediaDir = path.join(root, "public", "media");
const brandDir = path.join(root, "public", "brand");
const appDir = path.join(root, "src", "app");
const manifestPath = path.join(root, "src", "content", "media-manifest.json");

const catalogue = JSON.parse(await readFile(path.join(root, "src", "content", "photos.json"), "utf8"));
const previous = existsSync(manifestPath)
  ? JSON.parse(await readFile(manifestPath, "utf8"))
  : { photos: {}, social: {} };

const PIPELINE_VERSION = 1;
const FORMATS = {
  avif: { quality: 52, effort: 4 },
  webp: { quality: 76, effort: 5 },
};

/** Gentle colour correction only. Nothing here changes what is in a photograph. */
const TONES = {
  // The laboratory series was shot with a blue cast.
  lab: (image) =>
    image
      .recomb([
        [1.075, 0, 0],
        [0, 1, 0],
        [0, 0, 0.9],
      ])
      .modulate({ saturation: 0.97, brightness: 1.01 }),
  // Lifts an under-exposed room.
  lift: (image) => image.modulate({ brightness: 1.08 }),
  // Holds back a very bright outdoor background.
  sunlit: (image) => image.modulate({ brightness: 0.945, saturation: 1.08 }),
};

const SOCIAL = {
  home: "sports-torch-handover",
  about: "student-leaders-house-flags",
  academics: "biology-lab-microscope-pair",
  admissions: "march-past-drum-major",
  campus: "courtyard-morning-stretch",
  life: "expo-green-ball-drill",
};

const hashOf = (...parts) => {
  const hash = createHash("sha1");
  for (const part of parts) hash.update(part);
  return hash.digest("hex").slice(0, 8);
};

const masterFor = (id) =>
  ["jpg", "jpeg", "png", "webp", "tif"]
    .map((ext) => path.join(sourceDir, `${id}.${ext}`))
    .find((file) => existsSync(file));

const variantFiles = (id, entry) =>
  entry.widths.flatMap((w) => Object.keys(FORMATS).map((ext) => `${id}-${w}.${entry.hash}.${ext}`));

await mkdir(mediaDir, { recursive: true });

const manifest = { photos: {}, social: {} };
const missing = [];
let encoded = 0;

async function buildPhoto(photo) {
  const master = masterFor(photo.id);
  const before = previous.photos[photo.id];

  if (!master) {
    if (before && variantFiles(photo.id, before).every((f) => existsSync(path.join(mediaDir, f)))) {
      manifest.photos[photo.id] = before;
      return;
    }
    missing.push(photo.id);
    return;
  }

  const bytes = await readFile(master);
  const original = await sharp(bytes).metadata();
  // "trim" cuts a fraction off every edge, for masters with rounded corners or borders baked in.
  const inset = { x: Math.round(original.width * (photo.trim ?? 0)), y: Math.round(original.height * (photo.trim ?? 0)) };
  const meta = { width: original.width - 2 * inset.x, height: original.height - 2 * inset.y };
  const source = () =>
    photo.trim ? sharp(bytes).extract({ left: inset.x, top: inset.y, ...meta }) : sharp(bytes);
  const wanted = catalogue.sets[photo.set];
  if (!wanted) throw new Error(`Unknown set "${photo.set}" on ${photo.id}`);
  const widths = [...new Set(wanted.map((w) => Math.min(w, meta.width)))];
  const correction = photo.tone ? String(TONES[photo.tone]) : "";
  const settings = [PIPELINE_VERSION, correction, widths, FORMATS, ...(photo.trim ? [photo.trim] : [])];
  const hash = hashOf(bytes, JSON.stringify(settings));

  const largest = Math.max(...widths);
  const entry = {
    width: largest,
    height: Math.round((meta.height / meta.width) * largest),
    widths,
    hash,
  };

  const average = await sharp(bytes).resize(1, 1, { fit: "cover" }).removeAlpha().raw().toBuffer();
  entry.color = `#${[...average.subarray(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;

  for (const width of widths) {
    for (const [format, options] of Object.entries(FORMATS)) {
      const target = path.join(mediaDir, `${photo.id}-${width}.${hash}.${format}`);
      if (existsSync(target)) continue;
      let image = source().resize({ width, withoutEnlargement: true });
      if (photo.tone) image = TONES[photo.tone](image);
      // A little sharpening restores the detail lost in downscaling.
      image = image.sharpen({ sigma: 0.5 });
      await image[format](options).toFile(target);
      encoded += 1;
    }
  }
  manifest.photos[photo.id] = entry;
}

// Four photographs at a time keeps memory reasonable on a laptop.
const queue = [...catalogue.photos];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let photo = queue.shift(); photo; photo = queue.shift()) await buildPhoto(photo);
  }),
);

// Keep the manifest in catalogue order so diffs stay readable.
manifest.photos = Object.fromEntries(
  catalogue.photos.filter((p) => manifest.photos[p.id]).map((p) => [p.id, manifest.photos[p.id]]),
);

/* Brand files and icons are derived from the school's own logo, unchanged. */
const logo = path.join(sourceDir, "logo.png");
if (existsSync(logo)) {
  await mkdir(brandDir, { recursive: true });
  await copyFile(logo, path.join(brandDir, "arise-logo.png"));
  // Resized only. The PNG above is the untouched file and stays as the fallback.
  const logoWebp = { quality: 92, alphaQuality: 100, smartSubsample: true, effort: 6 };
  await sharp(logo).webp(logoWebp).toFile(path.join(brandDir, "arise-logo.webp"));
  await sharp(logo).resize({ width: 420 }).webp(logoWebp).toFile(path.join(brandDir, "arise-logo-420.webp"));

  // The tree and pencil symbol, cropped from the logo for small square icons.
  const symbol = await sharp(logo)
    .extract({ left: 11, top: 17, width: 152, height: 164 })
    .extend({ left: 20, right: 20, top: 14, bottom: 14, background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();
  const square = (size) => sharp(symbol).resize(size, size, { fit: "contain", background: "#ffffff" });
  await mkdir(appDir, { recursive: true });
  await square(192).png().toFile(path.join(appDir, "icon.png"));
  await square(180).png().toFile(path.join(appDir, "apple-icon.png"));

  // A one-image .ico that wraps a PNG, for browsers that ask for /favicon.ico.
  const png32 = await square(48).ensureAlpha().png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png32.length, 14);
  header.writeUInt32LE(22, 18);
  await writeFile(path.join(appDir, "favicon.ico"), Buffer.concat([header, png32]));
}

/* Social sharing images: a photograph above a white band carrying the full logo. */
for (const [key, id] of Object.entries(SOCIAL)) {
  const master = masterFor(id);
  if (!master || !existsSync(logo)) {
    if (previous.social?.[key]) manifest.social[key] = previous.social[key];
    continue;
  }
  const photo = catalogue.photos.find((p) => p.id === id);
  const [fx, fy] = photo.focus.split(" ").map((v) => Number.parseFloat(v) / 100);
  const meta = await sharp(master).metadata();
  const box = { width: 1200, height: 474 };
  const scale = Math.max(box.width / meta.width, box.height / meta.height);
  const sized = { width: Math.ceil(meta.width * scale), height: Math.ceil(meta.height * scale) };
  let picture = sharp(master)
    .resize(sized.width, sized.height)
    .extract({
      left: Math.round((sized.width - box.width) * fx),
      top: Math.round((sized.height - box.height) * fy),
      ...box,
    });
  if (photo.tone) picture = TONES[photo.tone](picture);
  const mark = await sharp(logo).resize({ height: 116 }).png().toBuffer();
  const output = await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } })
    .composite([
      { input: await picture.toBuffer(), left: 0, top: 0 },
      { input: mark, left: 48, top: 494 },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  const file = `og-${key}.${hashOf(output)}.jpg`;
  await writeFile(path.join(mediaDir, file), output);
  manifest.social[key] = `/media/${file}`;
}

if (missing.length) {
  console.error(`Missing masters for ${missing.length} photo(s):\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

/* Remove variants that nothing refers to any more. */
const keep = new Set([
  ...Object.entries(manifest.photos).flatMap(([id, entry]) => variantFiles(id, entry)),
  ...Object.values(manifest.social).map((url) => path.basename(url)),
]);
let removed = 0;
for (const file of await readdir(mediaDir)) {
  if (!keep.has(file)) {
    await unlink(path.join(mediaDir, file));
    removed += 1;
  }
}

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 1)}\n`);
console.log(
  `Photos: ${Object.keys(manifest.photos).length}. Encoded ${encoded} file(s), removed ${removed}.`,
);
