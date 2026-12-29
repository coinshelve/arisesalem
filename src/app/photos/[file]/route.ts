/**
 * Serves a photograph uploaded in the admin panel. The store it is kept in is private, so this
 * is the only way to it. A photograph never changes under its name; one the school takes down is
 * out of the store at once, and out of any copy kept along the way within a day.
 */
import { readStoredFile } from "@/lib/store";

const types: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const found = /^[a-z0-9-]{8,60}\.(webp|jpg|png)$/.exec(file);
  const stored = found && (await readStoredFile(`photos/${file}`));
  if (!stored) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(stored.body, {
    headers: {
      "Content-Type": types[found[1]],
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
      "Content-Disposition": "inline",
    },
  });
}
