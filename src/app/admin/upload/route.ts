/**
 * Takes a photograph from the admin panel, checks it, removes anything hidden in it and stores it
 * under a name nobody could guess. The panel shrinks a photograph in the browser first, so what
 * arrives is small. Photographs come here and not through a Server Action, which has a size limit.
 */
import { randomBytes } from "node:crypto";
import { isSignedIn } from "@/lib/admin-auth";
import { cleanImage } from "@/lib/image-bytes";
import { storeKind, writeStoredFile } from "@/lib/store";

const MAX_BYTES = 4 * 1024 * 1024;

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(origin) && new URL(origin as string).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameSite(request)) return reply(403, { message: "Send photos from the admin panel itself." });
  if (!(await isSignedIn())) return reply(401, { message: "Your sign-in has ended. Sign in again in another tab, then choose the photo again." });
  if (!storeKind()) return reply(503, { message: "There is nowhere to keep photos yet: no store is connected to the website." });
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return reply(413, { message: "That photo is too large." });

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_BYTES) return reply(413, { message: "That photo is too large." });
  const image = cleanImage(bytes);
  if (!image) return reply(415, { message: "That file is not a photo this page can use. Choose a JPEG, PNG or WebP." });

  const file = `${randomBytes(12).toString("hex")}.${image.ext}`;
  try {
    await writeStoredFile(`photos/${file}`, image.bytes, image.type);
  } catch (error) {
    console.error(`Admin panel: a photo was not stored (${error instanceof Error ? error.name : "unknown error"})`);
    return reply(502, { message: "The photo could not be stored. Try again in a minute." });
  }
  return reply(200, { upload: { file, width: image.width, height: image.height } });
}
