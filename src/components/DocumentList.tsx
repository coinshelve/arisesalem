import { statSync } from "node:fs";
import path from "node:path";
import { encodeFile, type DisclosureDocument } from "@/content/disclosure";
import { newTabFor } from "@/lib/links";

/** File size read from the copy in /public, so it is always accurate. */
function sizeOf(file: string) {
  if (!file.startsWith("/")) return null;
  try {
    const bytes = statSync(path.join(process.cwd(), "public", file)).size;
    return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`;
  } catch {
    // Failing the build is better than publishing a broken official document link.
    throw new Error(`Missing disclosure document: public${file}`);
  }
}

export function DocumentList({ documents }: { documents: DisclosureDocument[] }) {
  return (
    <ul className="index-list">
      {documents.map((doc) => {
        const size = sizeOf(doc.file);
        return (
          <li key={doc.ref} className="!py-0">
            <a href={encodeFile(doc.file)} className="doc-link" {...newTabFor(doc.file)}>
              <span className="fact">{doc.ref}</span>
              <span>
                <span className="doc-title font-semibold">{doc.title}</span>
                {doc.heldOnPreviousSite && (
                  <span className="small block text-muted">Opens the copy held on the school&apos;s current website</span>
                )}
              </span>
              <span className="small whitespace-nowrap text-muted">PDF{size ? `, ${size}` : ""}</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
