/**
 * Looks inside an uploaded photograph: what it really is (never what its name says), how large it
 * is, and a copy without the hidden details a camera adds, such as where and when it was taken.
 * The panel already redraws a photograph in the browser before sending it; this is the server's
 * own check, so nothing else can be stored or served in its place.
 */

export type CleanImage = { type: "image/jpeg" | "image/webp" | "image/png"; ext: "jpg" | "webp" | "png"; width: number; height: number; bytes: Uint8Array<ArrayBuffer> };

const text = (bytes: Uint8Array, at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length));

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const whole = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

/** JPEG: a chain of marked segments, then the picture. Camera, editor and comment segments are left out. */
function jpeg(bytes: Uint8Array): CleanImage | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const kept: Uint8Array[] = [bytes.subarray(0, 2)];
  let size: { width: number; height: number } | null = null;
  let at = 2;
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    // The picture itself starts here and runs to the end.
    if (marker === 0xda) {
      kept.push(bytes.subarray(at));
      return size && { type: "image/jpeg", ext: "jpg", ...size, bytes: join(kept) };
    }
    const length = (bytes[at + 2] << 8) | bytes[at + 3];
    if (length < 2 || at + 2 + length > bytes.length) return null;
    const frame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (frame) size = { height: (bytes[at + 5] << 8) | bytes[at + 6], width: (bytes[at + 7] << 8) | bytes[at + 8] };
    // APP1 is Exif and XMP, APP13 is IPTC, FE is a comment. APP0 and APP2 (the colour profile) stay.
    const hidden = marker === 0xfe || (marker >= 0xe0 && marker <= 0xef && marker !== 0xe0 && marker !== 0xe2 && marker !== 0xee);
    if (!hidden) kept.push(bytes.subarray(at, at + 2 + length));
    at += 2 + length;
  }
  return null;
}

/** WebP: a RIFF box of chunks. */
function webp(bytes: Uint8Array): CleanImage | null {
  if (text(bytes, 0, 4) !== "RIFF" || text(bytes, 8, 4) !== "WEBP") return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const kept: Uint8Array[] = [];
  let size: { width: number; height: number } | null = null;
  let at = 12;
  while (at + 8 <= bytes.length) {
    const name = text(bytes, at, 4);
    const length = view.getUint32(at + 4, true);
    const end = at + 8 + length + (length % 2);
    if (at + 8 + length > bytes.length) return null;
    const body = at + 8;
    if (name === "VP8X" && length >= 10) {
      size = { width: 1 + (view.getUint32(body + 4, true) & 0xffffff), height: 1 + (view.getUint32(body + 7, true) & 0xffffff) };
      const chunk = bytes.slice(at, Math.min(end, bytes.length));
      // The marks that say Exif (8) and XMP (4) follow.
      chunk[8] &= ~0x0c;
      kept.push(chunk);
    } else if (name !== "EXIF" && name !== "XMP ") {
      if (!size && name === "VP8 " && length >= 10) size = { width: view.getUint16(body + 6, true) & 0x3fff, height: view.getUint16(body + 8, true) & 0x3fff };
      if (!size && name === "VP8L" && length >= 5 && bytes[body] === 0x2f) {
        const bits = view.getUint32(body + 1, true);
        size = { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
      }
      kept.push(bytes.subarray(at, Math.min(end, bytes.length)));
    }
    at = end;
  }
  if (!size || kept.length === 0) return null;
  const body = join(kept);
  const head = new Uint8Array(12);
  head.set(bytes.subarray(0, 12));
  new DataView(head.buffer).setUint32(4, body.length + 4, true);
  return { type: "image/webp", ext: "webp", ...size, bytes: join([head, body]) };
}

/** PNG: a signature and a chain of chunks. */
function png(bytes: Uint8Array): CleanImage | null {
  if (text(bytes, 1, 3) !== "PNG" || bytes[0] !== 0x89) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const kept: Uint8Array[] = [bytes.subarray(0, 8)];
  let size: { width: number; height: number } | null = null;
  let at = 8;
  while (at + 12 <= bytes.length) {
    const length = view.getUint32(at);
    const name = text(bytes, at + 4, 4);
    const end = at + 12 + length;
    if (end > bytes.length) return null;
    if (name === "IHDR") size = { width: view.getUint32(at + 8), height: view.getUint32(at + 12) };
    if (!["eXIf", "tEXt", "iTXt", "zTXt", "tIME"].includes(name)) kept.push(bytes.subarray(at, end));
    at = end;
    if (name === "IEND") return size && { type: "image/png", ext: "png", ...size, bytes: join(kept) };
  }
  return null;
}

/** The photograph, checked and cleaned, or null when the file is anything but a JPEG, WebP or PNG in good order. */
export function cleanImage(bytes: Uint8Array): CleanImage | null {
  if (bytes.length < 32) return null;
  try {
    const image = jpeg(bytes) ?? webp(bytes) ?? png(bytes);
    return image && image.width > 0 && image.height > 0 && image.width <= 6000 && image.height <= 6000 ? image : null;
  } catch {
    return null;
  }
}
