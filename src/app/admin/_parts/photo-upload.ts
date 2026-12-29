"use client";

import { record, readUpload, smallWidth, type Upload } from "@/lib/settings";

/** What went wrong with a photograph, in words the office can act on. */
export class PhotoProblem extends Error {}

const read = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const address = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(address);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(address);
      reject(new PhotoProblem(`"${file.name}" could not be opened. Choose a JPEG, PNG or WebP photo.`));
    };
    image.src = address;
  });

/** Draws the photograph at a size, the right way up, on white where it has no colour of its own. */
function draw(image: HTMLImageElement, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (!pen) throw new PhotoProblem("This browser could not prepare the photo. Try another browser.");
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, width, height);
  pen.imageSmoothingQuality = "high";
  pen.drawImage(image, 0, 0, width, height);
  return canvas;
}

const encode = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

async function send(photo: Blob): Promise<Upload> {
  const answer = await fetch("/admin/upload", { method: "POST", headers: { "Content-Type": photo.type }, body: photo }).catch(() => null);
  if (!answer) throw new PhotoProblem("The website could not be reached. Check your connection, then choose the photo again.");
  const body = record(await answer.json().catch(() => null));
  const upload = readUpload(body.upload);
  if (!answer.ok || !upload) throw new PhotoProblem(typeof body.message === "string" ? body.message : "The photo could not be stored. Try again in a minute.");
  return upload;
}

/**
 * Makes a photograph from a phone or camera small enough for the web, here in the browser, and
 * stores it: once at up to `most` pixels, and once at a phone's size as a JPEG. Drawing it afresh
 * also leaves behind where and when it was taken; the server checks that again.
 */
export async function uploadPhoto(file: File, most = 1600): Promise<Upload> {
  const image = await read(file);
  const { naturalWidth, naturalHeight } = image;
  if (naturalWidth < 1 || naturalHeight < 1) throw new PhotoProblem(`"${file.name}" has nothing in it.`);
  const scale = Math.min(1, most / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = draw(image, width, height);
  let photo = await encode(canvas, "image/webp", 0.82);
  // Safari cannot write WebP and hands back a PNG, many times the size: a JPEG then.
  if (photo?.type !== "image/webp") photo = await encode(canvas, "image/jpeg", 0.84);
  if (!photo) throw new PhotoProblem("This browser could not prepare the photo. Try another browser.");
  const upload = await send(photo);
  if (width <= smallWidth) return upload;

  const small = await encode(draw(image, smallWidth, Math.max(1, Math.round((height / width) * smallWidth))), "image/jpeg", 0.8);
  return small ? { ...upload, small: (await send(small)).file } : upload;
}
